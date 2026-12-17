"use client";

import { useRouter } from "next/navigation";
import { useRef, useState, useTransition, type FormEvent } from "react";
import { LobbyHero } from "./lobby-hero";
import { GameList, type LobbyGame } from "./game-list";
import { JoinRoom } from "./join-room";
import { MyRoom } from "./my-room";

export function LobbyRooms({ games }: { games: LobbyGame[] }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [game, setGame] = useState(games[0]);
  const router = useRouter();
  const [navigating, navigate] = useTransition();
  const [saving, setBusy] = useState(false);
  const busy = navigating || saving;
  const [notice, setNotice] = useState("");
  const [createError, setCreateError] = useState("");
  const [revision, setRevision] = useState(0);

  function selectGame(selected: LobbyGame) {
    setGame(selected);
    setCreateError("");
    dialog.current?.showModal();
  }

  const openCreator = games.length && !busy ? () => selectGame(games[0]) : undefined;

  async function submit(action: "create" | "join" | "leave", body: object) {
    if (busy) return false;
    setBusy(true);
    setNotice("");
    setCreateError("");
    const report = action === "create" ? setCreateError : setNotice;
    try {
      const path = action === "create" ? "/api/rooms" : "/api/rooms/" + action;
      const response = await fetch(path, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (response.status === 401) {
        window.location.replace("/login");
        return false;
      }
      const data = await response.json();
      if (!response.ok) {
        report(data.message || "ทำรายการไม่สำเร็จ กรุณาลองอีกครั้ง");
        return false;
      }
      dialog.current?.close();
      if (action !== "leave") {
        navigate(() => router.push("/room/" + data.roomCode));
        return true;
      }
      setNotice(data.message + " · " + data.roomCode);
      setRevision(value => value + 1);
      document.getElementById("my-room")?.scrollIntoView({ block: "nearest" });
      return true;
    } catch {
      report("ติดต่อเซิร์ฟเวอร์ไม่ได้ กรุณาตรวจสอบห้องของฉันก่อนลองอีกครั้ง");
      return false;
    } finally {
      setBusy(false);
    }
  }

  function create(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    void submit("create", { gameCode: game.code, maxPlayers: Number(form.get("capacity")) });
  }

  return (
    <>
      <LobbyHero onCreate={openCreator} />
      <GameList games={games} onSelect={selectGame} />
      <div className="grid grid-cols-1 gap-6 md:grid-cols-3 md:gap-4 lg:gap-6">
        <div className="md:col-span-2">
          <JoinRoom busy={busy} onJoin={roomCode => submit("join", { roomCode })} />
        </div>
        <MyRoom key={revision} notice={notice} busy={busy} onCreate={openCreator}
          onLeave={roomCode => submit("leave", { roomCode })} />
      </div>
      {game && (
        <dialog ref={dialog} aria-labelledby="creator-title" onCancel={e => { if (busy) e.preventDefault(); }}
          className="m-auto w-[min(90vw,420px)] border-4 border-[#c5a364] bg-[#fff0cb] p-6 text-[#193b31] shadow-[0_8px_0_#102c24] backdrop:bg-black/65">
          <form onSubmit={create} className="grid gap-5">
            <h2 id="creator-title" className="text-3xl font-bold text-[#a5342d]">สร้างห้อง</h2>
            <label className="grid gap-1 font-bold">เกม
              <select disabled={busy} value={game.code} className="border-2 bg-white p-2"
                onChange={e => setGame(games[e.target.selectedIndex])}>
                {games.map(item => <option key={item.code} value={item.code}>{item.name}</option>)}
              </select>
            </label>
            <label className="grid gap-1 font-bold">จำนวนผู้เล่นสูงสุด
              <select key={game.code} name="capacity" disabled={busy} className="border-2 bg-white p-2"
                defaultValue={Math.max(game.minPlayers, Math.min(4, game.maxPlayers))}>
                {Array.from({ length: game.maxPlayers - game.minPlayers + 1 }, (_, i) => (
                  <option key={i} value={game.minPlayers + i}>{game.minPlayers + i} คน</option>
                ))}
              </select>
            </label>
            {createError && <p role="alert" className="text-[#a5342d]">{createError}</p>}
            <div className="grid grid-cols-2 gap-3 font-bold">
              <button type="button" disabled={busy} onClick={() => dialog.current?.close()}>ยกเลิก</button>
              <button disabled={busy} className="bg-[#edb74f] py-3 shadow-[0_4px_0_#193b31]">
                {busy ? "กำลังสร้าง…" : "สร้างห้อง"}
              </button>
            </div>
          </form>
        </dialog>
      )}
    </>
  );
}
