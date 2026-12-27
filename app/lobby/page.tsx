import { Suspense } from "react";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { roomCapacity } from "@/lib/room-rules";
import { prisma } from "@/lib/prisma";
import { LobbyRooms } from "@/app/_components/lobby-rooms";
import { GameFooter } from "@/app/_components/game-brand";
import { LobbyNavbar } from "@/app/_components/lobby-navbar";

export default function LobbyPage() {
    return (
        <Suspense fallback={<p>กำลังโหลด...</p>}>
            <LobbyContent />
        </Suspense>
    );
}


async function LobbyContent() {
    const session = await auth.api.getSession({
        headers: await headers(),
    });

    if (!session) {
        redirect("/login");
    }
    const games = await prisma.game.findMany({
        where: { isEnabled: true },
        select: { code: true, name: true, minPlayers: true, maxPlayers: true },
        orderBy: { code: "asc" },
    });
    games.sort((a, b) => Number(b.code === "POK_DENG") - Number(a.code === "POK_DENG"));

    return (
        <main className="relative isolate mx-auto flex min-h-dvh max-w-[1440px] flex-col justify-between gap-7 px-4 py-5 md:px-8 lg:gap-8 lg:py-7 xl:px-12">

            <div className="fixed inset-0 -z-10 bg-[url('/ylp/lobby-background.png')] bg-cover bg-center bg-no-repeat">
                <div className="absolute inset-0 bg-linear-to-b from-black/35 via-black/30 to-black/50" />
            </div>

            <LobbyNavbar name={session.user.name} />

            <LobbyRooms games={games.map(game => ({ ...game, maxPlayers: roomCapacity(game) }))} />
            <div className="border-t border-[#cfcaaa]/40 pt-4 drop-shadow-[0_2px_3px_#000]">
                <GameFooter auth />
            </div>

        </main>
    );
}
