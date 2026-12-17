import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { notifyRoomsChanged } from "@/lib/room-events";
import { prisma } from "@/lib/prisma";

export async function POST(request: Request) {
    const session = await auth.api.getSession({ headers: request.headers });
    if (!session) {
        return NextResponse.json({ message: "กรุณาเข้าสู่ระบบ" }, { status: 401 });
    }

    const body = await request.json().catch(() => null);
    const code = typeof body?.roomCode === "string" ? body.roomCode.trim() : "";
    if (!/^[A-Za-z0-9]{6}$/.test(code)) {
        return NextResponse.json(
            { message: "กรุณากรอกรหัสห้อง 6 ตัว ใช้ตัวอักษรอังกฤษหรือตัวเลข" },
            { status: 400 }
        );
    }

    const roomCode = code.toUpperCase();
    const userId = session.user.id;

    const recipients: string[] = [];
    const response = await prisma.$transaction(async (tx) => {
        // Serialize joins to this room before reading occupied seats.
        const [room] = await tx.$queryRaw<{
            id: string;
            status: string;
            maxPlayers: number;
        }[]>`
            SELECT id, status, "maxPlayers" FROM "room"
            WHERE "roomCode" = ${roomCode} FOR UPDATE
        `;

        if (!room) {
            return NextResponse.json({ message: "ไม่พบห้อง" }, { status: 404 });
        }
        if (room.status !== "WAITING") {
            return NextResponse.json({ message: "ห้องนี้ไม่เปิดรับผู้เล่น" }, { status: 409 });
        }

        const roomId = room.id;
        const members = await tx.roomMember.findMany({
            where: { roomId, leftAt: null },
            select: { userId: true, seatNo: true },
        });

        const existing = members.find((member) => member.userId === userId);
        if (existing) {
            return NextResponse.json({
                message: "คุณอยู่ในห้องนี้แล้ว", roomId, roomCode, seatNo: existing.seatNo,
            });
        }

        const occupied = new Set(members.map((member) => member.seatNo));
        let seatNo = 1;
        while (occupied.has(seatNo)) seatNo++;

        if (members.length >= room.maxPlayers || seatNo > room.maxPlayers) {
            return NextResponse.json({ message: "ห้องเต็มแล้ว" }, { status: 409 });
        }

        recipients.push(userId, ...members.map(m => m.userId));
        await tx.roomMember.upsert({
            where: { roomId_userId: { roomId, userId } },
            create: { roomId, userId, seatNo },
            update: { seatNo, joinedAt: new Date(), leftAt: null, isReady: false },
        });

        return NextResponse.json(
            { message: "เข้าร่วมห้องสำเร็จ", roomId, roomCode, seatNo },
            { status: 201 }
        );
    });
    if (response.ok) notifyRoomsChanged(recipients);
    return response;
}
