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
        // Lock the same row as join before changing seats or transferring ownership.
        const [room] = await tx.$queryRaw<{
            id: string;
            status: string;
            hostUserId: string;
        }[]>`
            SELECT id, status, "hostUserId" FROM "room"
            WHERE "roomCode" = ${roomCode} FOR UPDATE
        `;

        if (!room) {
            return NextResponse.json({ message: "ไม่พบห้อง" }, { status: 404 });
        }
        if (room.status !== "WAITING") {
            return NextResponse.json(
                { message: "ออกจากห้องได้เฉพาะช่วงรอผู้เล่น" },
                { status: 409 }
            );
        }

        const roomId = room.id;
        const leftAt = new Date();
        const { count } = await tx.roomMember.updateMany({
            where: { roomId, userId, leftAt: null },
            data: { leftAt, seatNo: null, isReady: false },
        });
        if (!count) {
            return NextResponse.json({ message: "คุณไม่ได้อยู่ในห้องนี้" }, { status: 404 });
        }

        const remaining = await tx.roomMember.findMany({
            where: { roomId, leftAt: null },
            orderBy: { seatNo: "asc" },
            select: { userId: true },
        });
        recipients.push(userId, ...remaining.map(m => m.userId));
        let hostUserId: string | null = room.hostUserId;
        if (userId === room.hostUserId) {
            const nextHost = remaining[0];
            hostUserId = nextHost?.userId ?? null;
            await tx.room.update({
                where: { id: roomId },
                data: nextHost
                    ? { hostUserId: nextHost.userId }
                    : { status: "CLOSED", closedAt: leftAt },
            });
        }

        return NextResponse.json({
            message: "ออกจากห้องสำเร็จ",
            roomId,
            roomCode,
            status: hostUserId === null ? "CLOSED" : "WAITING",
            hostUserId,
        });
    });
    if (response.ok) notifyRoomsChanged(recipients);
    return response;
}
