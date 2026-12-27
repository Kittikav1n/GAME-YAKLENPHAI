"use client";

import { useRoomUpdates } from "@/app/_components/use-room-updates";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import styles from "./table.module.css";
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

  // Keep database seats stable and rotate only the local view.
  const first = me?.seat ?? 1;
  const seats = Array.from({ length: capacity }, (_, i) => (first - 1 + i) % capacity + 1);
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

  const hint = playing ? "ยังไม่ได้เปิดระบบแจกไพ่" :
    missing > 0 ? "ต้องการผู้เล่นอีก " + missing + " คน" :
    canStart ? (me?.host ? "ทุกคนพร้อมแล้ว" : "ทุกคนพร้อมแล้ว รอเจ้าห้องเริ่มเกม") :
    "รออีก " + (players.length - ready) + " คนกดพร้อม";

  return (
    <main className={styles.room}>
      <header className={styles.header}>
        <a href="/lobby">◀ ล็อบบี้</a>
        <h1>{game.name} <small>{playing ? "เริ่มแมตช์แล้ว" : "ห้องรอเพื่อน"}</small></h1>
        <span>{online ? "● เชื่อมต่อแล้ว" : "กำลังเชื่อมต่อ…"}</span>
      </header>
      <div className={styles.info}>
        <span>{players.length}/{capacity} คน</span>
        <strong>รหัสห้อง <b className="select-all">{code}</b></strong>
        {!playing && <button onClick={invite}>คัดลอกรหัส</button>}
      </div>
      <section className={styles.stage} aria-label="ที่นั่งรอบโต๊ะ">
        <div className={styles.table}>
          <strong>{playing ? "เริ่มแมตช์แล้ว" : canStart ? "พร้อมเริ่มเกม" : "รอเพื่อนพร้อม"}</strong>
        </div>
        <ol className={styles.seats} data-size={capacity}>
          {seats.map(seat => {
            const player = players.find(p => p.seat === seat);
            return (
              <li key={seat} aria-label={"ที่นั่ง " + seat}>
                {player ? (
                  <div className={styles.player}>
                    {player.me && <small>คุณ</small>}
                    <strong title={player.name}>{player.name}</strong>
                    {player.host ? <span className={styles.host}>เจ้าห้อง</span> :
                      playing ? <span>ร่วมแมตช์</span> :
                      player.ready ? <span className={styles.ready}>✓ พร้อม</span> : <span>◷ ยังไม่พร้อม</span>}
                  </div>
                ) : !playing && (
                  <button className={styles.invite} onClick={invite} aria-label={"ชวนเพื่อน ที่นั่ง " + seat}>+ ชวนเพื่อน</button>
                )}
              </li>
            );
          })}
        </ol>
      </section>
      <footer className={styles.footer}>
        <div className={styles.actions}>
          {!playing && (me?.host ?
            <button disabled={!canStart || busy} onClick={() => act("start")}>เริ่มเกม</button> :
            <button disabled={busy} onClick={() => act(me?.ready ? "unready" : "ready")}>
              {me?.ready ? "ยกเลิกพร้อม" : "พร้อมแล้ว"}
            </button>)}
          {playing && me?.host && matchId && <button disabled={busy} onClick={() => act("cancel")}>กลับห้องรอ</button>}
          {!playing && <button disabled={busy} className={styles.leave} onClick={() => act("leave")}>ออกจากห้อง</button>}
        </div>
        <p aria-live="polite">{hint}</p>
        <p role="status">{busy ? "กำลังอัปเดต…" : message}</p>
      </footer>
    </main>
  );
}
