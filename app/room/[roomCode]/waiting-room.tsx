"use client";

import { useRoomUpdates } from "@/app/_components/use-room-updates";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { updateTable } from "./actions";

type Player = { name: string; seat: number | null; ready: boolean; host: boolean; me: boolean };
type Props = {
  code: string;
  game: { name: string; minPlayers: number };
  capacity: number;
  playing: boolean;
  matchId?: string;
  players: Player[];
};

export function WaitingRoom({ code, game, capacity, playing, matchId, players }: Props) {
  const router = useRouter();
  const [busy, startTransition] = useTransition();
  const [message, setMessage] = useState("");
  const me = players.find(p => p.me);
  const ready = players.filter(p => p.ready).length;
  const missing = game.minPlayers - players.length;
  const canStart = missing <= 0 && ready === players.length;

  const online = useRoomUpdates(() => router.refresh());

  async function invite() {
    try {
      await navigator.clipboard.writeText(code);
      setMessage("คัดลอกรหัสแล้ว ส่งให้เพื่อนกรอกที่หน้าล็อบบี้ได้เลย");
    } catch {
      setMessage("คัดลอกรหัสด้วยตัวเองได้ที่ด้านบนของโต๊ะ");
    }
  }

  function act(action: Parameters<typeof updateTable>[1] | "leave") {
    if (busy) return;
    if (action === "leave" && !window.confirm(players.length === 1 ? "ออกและปิดห้องนี้?" :
      me?.host ? "ออกจากห้องและส่งต่อสิทธิ์เจ้าห้องให้เพื่อน?" : "ออกจากห้องนี้?")) return;
    if (action === "cancel" && !window.confirm("ยกเลิกแมตช์แล้วให้ทุกคนกดพร้อมใหม่?")) return;
    setMessage("");
    startTransition(async () => {
      try {
        if (action === "leave") {
          const response = await fetch("/api/rooms/leave", {
            method: "POST", headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ roomCode: code }),
          });
          if (response.ok || response.status === 401) {
            window.location.replace(response.ok ? "/lobby" : "/login");
            return;
          }
          setMessage((await response.json()).message);
        } else {
          setMessage(await updateTable(code, action, matchId));
        }
        router.refresh();
      } catch {
        setMessage("ติดต่อเซิร์ฟเวอร์ไม่ได้ กรุณาลองอีกครั้ง");
      }
    });
  }

  const button = "border-b-4 border-black/30 px-6 py-3 font-bold text-lg text-[#152c26] disabled:opacity-50 disabled:cursor-default";
  return (
    <main className="relative isolate grid min-h-dvh place-items-center px-4 py-8">
      <div className="fixed inset-0 -z-10 bg-[url('/ylp/lobby-background.png')] bg-cover bg-center">
        <div className="absolute inset-0 bg-black/55" />
      </div>
      <div className="w-full min-w-0 max-w-4xl">
        <header className="flex flex-wrap items-center justify-between gap-4 border-4 border-[#52644d] bg-[#193b31] px-5 py-3 shadow-[0_6px_0_#102c24]">
          <div>
            <a href="/lobby">◀ ล็อบบี้</a>
            <p className="text-sm text-[#ffde91]">{online ? "● เชื่อมต่อแล้ว" : "กำลังเชื่อมต่อ…"}</p>
          </div>
          <h1 className="text-2xl font-bold">{game.name} · {players.length}/{capacity} คน</h1>
          <div className="flex items-center gap-3">
            <strong className="select-all font-[family-name:var(--font-display)] text-2xl tracking-widest text-[#edb74f]">{code}</strong>
            {!playing && <button onClick={invite} className="border border-[#edb74f] px-3 py-2">คัดลอกรหัส</button>}
          </div>
        </header>
        <section className="my-7 border-4 border-[#d8ad61] bg-[#194367] p-4 text-center shadow-[0_9px_0_#102c24,inset_0_0_0_4px_#102c43] sm:p-8">
          <h2 className="text-3xl font-bold">{playing ? "เริ่มแมตช์แล้ว" : "รอเพื่อนเข้าวง"}</h2>
          <p className="mt-2 text-[#ffde91]">
            {playing ? "ยังไม่ได้เปิดระบบแจกไพ่" : missing > 0 ? "ต้องการผู้เล่นอีก " + missing + " คน" :
              canStart ? "ทุกคนพร้อมแล้ว รอเจ้าห้องเริ่มเกม" : "พร้อมแล้ว " + ready + "/" + players.length + " คน"}
          </p>
          <ol className="my-6 flex flex-wrap justify-center gap-3 sm:gap-5">
            {Array.from({ length: capacity }, (_, index) => {
              const seat = index + 1;
              const player = players.find(p => p.seat === seat);
              if (!player && playing) return null;
              return (
                <li key={seat} className="w-[calc(50%-6px)] min-w-0 sm:w-40">
                  {player ? (
                    <div className={`h-full border-4 bg-[#fff0cb] p-2 text-[#193b31] shadow-[0_6px_0_#872d26] ${player.me ? "border-[#edb74f]" : "border-[#c5a364]"}`}>
                      <p className="text-sm">{seat} {player.host && "· เจ้าห้อง"} {player.me && "· คุณ"}</p>
                      <strong className="my-2 block truncate text-xl text-[#a5342d]" title={player.name}>{player.name}</strong>
                      <span className="font-bold">{playing ? "ร่วมแมตช์" : player.ready ? "✓ พร้อมแล้ว" : "ยังไม่พร้อม"}</span>
                    </div>
                  ) : (
                    <button onClick={invite} className="h-full min-h-28 w-full border-2 border-dashed border-[#fff0cb]/60 bg-black/15">
                      ที่นั่ง {seat}<br /><strong className="text-lg text-[#ffde91]">+ ชวนเพื่อน</strong>
                    </button>
                  )}
                </li>
              );
            })}
          </ol>
          <div className="flex flex-wrap justify-center gap-3">
            {!playing && <>
              <button disabled={busy} className={button + " bg-[#fff0cb]"} onClick={() => act(me?.ready ? "unready" : "ready")}>
                {me?.ready ? "ยกเลิกพร้อม" : "พร้อมแล้ว"}
              </button>
              {me?.host && <button disabled={!canStart || busy} onClick={() => act("start")} className={button + " bg-[#edb74f]"}>เริ่มเกม</button>}
            </>}
            {playing && me?.host && matchId && <button disabled={busy} onClick={() => act("cancel")} className={button + " bg-[#edb74f]"}>กลับห้องรอ</button>}
          </div>
          <p role="status" className="mt-4 empty:hidden">{busy ? "กำลังอัปเดต…" : message}</p>
        </section>
        {!playing && <button disabled={busy} onClick={() => act("leave")} className="block bg-[#a5342d] px-5 py-3 font-bold shadow-[0_5px_0_#241b15]">ออกจากห้อง</button>}
      </div>
    </main>
  );
}
