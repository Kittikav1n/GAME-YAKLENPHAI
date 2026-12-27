import { auth } from "@/lib/auth";
import { NextResponse } from "next/server";
import { notifyRoomsChanged } from "@/lib/room-events";
import { roomCapacity } from "@/lib/room-rules";
import { prisma } from "@/lib/prisma";
import { generateRoomCode } from "@/lib/room-code";
import { Prisma } from "@/generated/prisma/client";

const MAX_CODE_ATTEMPTS = 5;

export async function POST(request: Request) {
    const session = await auth.api.getSession({
        headers: request.headers,
    });

    if (!session) {
        return NextResponse.json(
            { message: "กรุณาเข้าสู่ระบบ" },
            { status: 401 }
        );
    }

    const body = await request.json().catch(() => null);

    if (!body || typeof body !== "object" || Array.isArray(body)) {
        return NextResponse.json(
            { message: "ข้อมูลไม่ถูกต้อง" },
            { status: 400 }
        );
    }

    const { gameCode, maxPlayers } = body;

    if (typeof gameCode !== "string" || !gameCode.trim()) {
        return NextResponse.json(
            { message: "กรุณาระบุรหัสเกมให้ถูกต้อง" },
            { status: 400 }
        );
    }

    if (!Number.isInteger(maxPlayers)) {
        return NextResponse.json(
            { message: "กรุณาระบุจำนวนผู้เล่นเป็นจำนวนเต็ม" },
            { status: 400 }
        );
    }

    const game = await prisma.game.findUnique({
        where: { code: gameCode.trim().toUpperCase() },
    });

    if (!game || !game.isEnabled) {
        return NextResponse.json(
            { message: "ไม่พบเกมหรือเกมถูกปิดให้บริการ" },
            { status: 404 }
        );
    }

    const limit = roomCapacity(game);
    if (maxPlayers < game.minPlayers || maxPlayers > limit) {
        return NextResponse.json(
            { message: `เกม${game.name} รองรับผู้เล่น ${game.minPlayers}-${limit} คน` },
            { status: 400 }
        );
    }

    const hostUserId = session.user.id;

    for (let attempt = 0; attempt < MAX_CODE_ATTEMPTS; attempt++) {
        const roomCode = generateRoomCode();
        try {
            const room = await prisma.room.create({
                data: {
                    roomCode,
                    gameCode: game.code,
                    hostUserId,
                    maxPlayers,
                    members: {
                        create: { userId: hostUserId, seatNo: 1 },
                    },
                },
                select: {
                    id: true,
                    roomCode: true,
                    hostUserId: true,
                    gameCode: true,
                    maxPlayers: true,
                    status: true,
                },
            });

            notifyRoomsChanged([hostUserId]);
            return NextResponse.json(
                { message: "สร้างห้องสำเร็จ", ...room, gameName: game.name },
                { status: 201 }
            );
        } catch (error) {
            if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
                // Only retry a unique constraint failure if this code is already taken.
                const existing = await prisma.room.findUnique({
                    where: { roomCode },
                    select: { id: true },
                });
                if (existing) continue;
            }
            throw error;
        }
    }

    return NextResponse.json(
        { message: "สร้างรหัสห้องไม่สำเร็จ กรุณาลองอีกครั้ง" },
        { status: 503 }
    );
}

export async function GET(request: Request) {
    const session = await auth.api.getSession({ headers: request.headers });
    if (!session) {
        return NextResponse.json({ message: "กรุณาเข้าสู่ระบบ" }, { status: 401 });
    }

    const userId = session.user.id;
    const memberships = await prisma.roomMember.findMany({
        where: {
            userId,
            leftAt: null,
            room: { status: { in: ["WAITING", "PLAYING"] } },
        },
        orderBy: [{ joinedAt: "desc" }, { roomId: "asc" }],
        select: {
            seatNo: true,
            isReady: true,
            room: {
                select: {
                    id: true,
                    roomCode: true,
                    status: true,
                    hostUserId: true,
                    maxPlayers: true,
                    gameCode: true,
                    game: { select: { name: true } },
                    _count: { select: { members: { where: { leftAt: null } } } },
                },
            },
        },
    });

    const rooms = memberships.map(({ room, seatNo, isReady }) => ({
        roomId: room.id,
        roomCode: room.roomCode,
        gameCode: room.gameCode,
        gameName: room.game.name,
        status: room.status,
        memberCount: room._count.members,
        maxPlayers: room.maxPlayers,
        isHost: room.hostUserId === userId,
        seatNo,
        isReady: room.hostUserId === userId || isReady,
    }));

    return NextResponse.json({ rooms }, {
        headers: { "Cache-Control": "private, no-store" },
    });
}
