import { Suspense } from "react";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { WaitingRoom } from "./waiting-room";

type Props = { params: Promise<{ roomCode: string }> };

export default function RoomPage({ params }: Props) {
  return (
    <Suspense fallback={<p className="p-8 text-center">กำลังเปิดโต๊ะ…</p>}>
      <RoomContent params={params} />
    </Suspense>
  );
}

async function RoomContent({ params }: Props) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect("/login");
  const userId = session.user.id;
  const code = (await params).roomCode.toUpperCase();
  if (!/^[A-Z0-9]{6}$/.test(code)) redirect("/lobby");

  const room = await prisma.room.findFirst({
    where: {
      roomCode: code, status: { in: ["WAITING", "PLAYING"] },
      members: { some: { userId, leftAt: null } },
    },
    select: {
      status: true, maxPlayers: true, hostUserId: true,
      game: { select: { name: true, minPlayers: true } },
      match: {
        where: { status: "IN_PROGRESS", round: { none: {} } },
        select: { id: true }, take: 1,
      },
      members: {
        where: { leftAt: null }, orderBy: { seatNo: "asc" },
        select: { userId: true, seatNo: true, isReady: true, user: { select: { name: true } } },
      },
    },
  });
  if (!room) redirect("/lobby");

  return (
    <WaitingRoom key={code} code={code} game={room.game} capacity={room.maxPlayers}
      playing={room.status === "PLAYING"} matchId={room.match[0]?.id}
      players={room.members.map(member => ({
        name: member.user.name, seat: member.seatNo, ready: member.userId === room.hostUserId || member.isReady,
        host: member.userId === room.hostUserId, me: member.userId === userId,
      }))}
    />
  );
}
