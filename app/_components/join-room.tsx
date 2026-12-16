"use client";

import { useState, type FormEvent } from "react";

export function JoinRoom() {
  const [roomCode, setRoomCode] = useState("");

  function handleJoinRoom(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!roomCode.trim()) {
      alert("กรุณากรอกรหัสห้อง");
      return;
    }

    alert("ระบบเข้าร่วมห้องยังไม่เปิดใช้งาน");
  }

  return (
    <section className="flex h-full flex-col border-4 border-[#52644d] bg-[#193b31]
                        p-4 lg:p-5 xl:p-6 shadow-[0_8px_0_#102c24]">

      <h2 className="text-2xl font-bold text-[#fff0cb]">
        มีรหัสห้องอยู่แล้ว?
      </h2>

      <p className="mt-2 text-base lg:text-lg text-[#cfcaaa]">
        กรอกรหัสจากเพื่อน แล้วเข้าวงได้เลย
      </p>

      <form
        onSubmit={handleJoinRoom}
        className="mt-auto flex flex-col gap-3 pt-4 sm:flex-row"
      >
        <input
          type="text"
          aria-label="รหัสห้อง"
          placeholder="ใส่รหัสห้อง"
          value={roomCode}
          onChange={(event) => setRoomCode(event.target.value)}
          className="min-w-0 flex-1 border-2 border-[#52644d]
                     bg-[#102c24] px-4 py-3 text-lg
                     text-[#fff0cb] placeholder:text-[#82977e]
                     focus:border-[#edb74f] focus:outline-none"
        />

        <button
          type="submit"
          className="shrink-0 border-4 border-[#d5c49b]
                     bg-[#fff0cb] px-5 py-2 text-lg xl:w-[31%] xl:text-xl font-bold
                     text-[#193b31] shadow-[0_5px_0_#102c24]
                     hover:brightness-110"
        >
          เข้าร่วมห้อง
        </button>
      </form>

    </section>
  );
}