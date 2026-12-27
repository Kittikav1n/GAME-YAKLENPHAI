"use server";

import { randomUUID } from "node:crypto";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { notifyRoomsChanged } from "@/lib/room-events";
import { prisma } from "@/lib/prisma";

export async function updateTable(code: string, action: "ready" | "unready" | "start" | "cancel", matchId?: string) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect("/login");
  const userId = session.user.id;
  if (typeof code !== "string" || !/^[A-Z0-9]{6}$/.test(code)) return "รหัสห้องไม่ถูกต้อง";

  const recipients: string[] = [];
  const error = await prisma.$transaction(async tx => {
    // Serialize readiness and match transitions with join and leave.
    await tx.$queryRaw`SELECT id FROM room WHERE "roomCode" = ${code} FOR UPDATE`;
    const room = await tx.room.findUnique({
      where: { roomCode: code },
      include: {
        game: true,
        members: { where: { leftAt: null }, select: { userId: true, seatNo: true, isReady: true } },
      },
    });
    if (!room || !room.members.some(m => m.userId === userId)) return "คุณไม่ได้อยู่ในห้องนี้";
    recipients.push(...room.members.map(m => m.userId));
    const roomId = room.id;
    const host = room.hostUserId === userId;
    if (action === "cancel") {
      if (!host || room.status !== "PLAYING" || typeof matchId !== "string") return "กลับห้องรอไม่ได้";
      const result = await tx.match.updateMany({
        where: { id: matchId, roomId, status: "IN_PROGRESS", round: { none: {} } },
        data: { status: "CANCELLED", endedAt: new Date() },
      });
      if (!result.count) return "แมตช์เปลี่ยนไปหรือแจกไพ่แล้ว";
      await tx.roomMember.updateMany({ where: { roomId, leftAt: null }, data: { isReady: false } });
      await tx.room.update({ where: { id: roomId }, data: { status: "WAITING" } });
      return "";
    }
    if (room.status !== "WAITING") return "ห้องนี้ไม่ได้อยู่ในช่วงรอผู้เล่น";
    if (action === "ready" || action === "unready") {
      if (host) return "เจ้าห้องพร้อมโดยอัตโนมัติ";
      await tx.roomMember.update({
        where: { roomId_userId: { roomId, userId } }, data: { isReady: action === "ready" },
      });
      return "";
    }
    if (action !== "start" || !host) return "เฉพาะเจ้าห้องเท่านั้นที่เริ่มเกมได้";
    if (!room.game.isEnabled) return "เกมนี้ปิดให้บริการ";
    if (room.members.length < room.game.minPlayers || room.members.some(m => (m.userId !== userId && !m.isReady) || !m.seatNo)) {
      return "รอให้ผู้เล่นครบขั้นต่ำและทุกคนกดพร้อม";
    }
    await tx.match.create({
      data: {
        id: randomUUID(), roomId, gameCode: room.gameCode, rulesSnapshot: room.settings ?? {},
        match_player: { create: room.members.map(m => ({ userId: m.userId, seatNo: m.seatNo! })) },
      },
    });
    await tx.room.update({ where: { id: roomId }, data: { status: "PLAYING" } });
    return "";
  });
  if (!error) notifyRoomsChanged(recipients);
  return error;
}
