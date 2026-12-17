import { useRoomUpdates } from "./use-room-updates";
import { useEffect, useState } from "react";

type Room = {
  roomCode: string;
  gameName: string;
  status: "WAITING" | "PLAYING";
  memberCount: number;
  maxPlayers: number;
  isHost: boolean;
  seatNo: number;
};

export function MyRoom({ notice, busy, onCreate, onLeave }: {
  notice: string;
  busy: boolean;
  onCreate?: () => void;
  onLeave: (code: string) => void;
}) {
  const [rooms, setRooms] = useState<Room[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [refresh, setRefresh] = useState(0);

  useRoomUpdates(() => setRefresh(value => value + 1));

  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      try {
        const response = await fetch("/api/rooms", { signal: controller.signal, cache: "no-store" });
        if (response.status === 401) {
          window.location.replace("/login");
          return;
        }
        if (!response.ok) throw new Error();
        const data = await response.json();
        setRooms(data.rooms);
        setError(false);
      } catch {
        if (!controller.signal.aborted) setError(true);
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }
    void load();
    return () => controller.abort();
  }, [refresh]);

  return (
    <section id="my-room" className="flex flex-col gap-3 border-4 border-[#957542] bg-[#493426]
      p-4 text-[#fff0cb] lg:p-5 xl:p-6 shadow-[0_8px_0_#241b15]">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-2xl font-bold">ห้องของฉัน</h2>
        <button disabled={busy || loading} className="text-[#edb74f]" onClick={() => {
          setLoading(true);
          setRefresh(value => value + 1);
        }}>รีเฟรช</button>
      </div>
      <p role="status" className="text-[#edb74f] empty:hidden">{busy ? "กำลังดำเนินการ…" : notice}</p>
      {loading ? <p>กำลังโหลดห้อง…</p> : error ? <p role="alert">โหลดห้องไม่ได้ กดรีเฟรชเพื่อลองอีกครั้ง</p> :
        rooms.length === 0 ? (
          <>
            <p className="text-[#cfcaaa] lg:text-lg">ยังไม่มีห้องที่กำลังเล่น<br />เลือกเกม หรือสร้างห้องเพื่อเริ่มวง</p>
            {onCreate && <button onClick={onCreate} className="mt-auto flex justify-between text-xl font-bold text-[#edb74f]">
              ไปสร้างห้อง<span>▶</span>
            </button>}
          </>
        ) : (
          <ul className="max-h-64 divide-y divide-[#957542] overflow-y-auto">
            {rooms.map(room => (
              <li key={room.roomCode} className="py-2">
                <strong className="text-xl">{room.gameName} · <span className="select-all text-[#edb74f]">{room.roomCode}</span></strong>
                <p>{room.memberCount}/{room.maxPlayers} คน · ที่นั่ง {room.seatNo} {room.isHost && "· เจ้าห้อง"}</p>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <a className="font-bold underline underline-offset-4" href={`/room/${room.roomCode}`}>กลับเข้าห้อง</a>
                  {room.status === "PLAYING" ? "กำลังเล่น" : <>
                    รอผู้เล่น
                    <button disabled={busy} className="py-2 text-[#edb74f]" onClick={() => {
                      const hint = room.memberCount === 1 ? "ห้องจะถูกปิด" : "สิทธิ์เจ้าห้องจะส่งต่อให้เพื่อน";
                      if (!room.isHost || window.confirm("ออกจากห้อง " + room.roomCode + " หรือไม่? " + hint)) onLeave(room.roomCode);
                    }}>ออกจากห้อง</button>
                  </>}
                </div>
              </li>
            ))}
          </ul>
        )}
    </section>
  );
}
