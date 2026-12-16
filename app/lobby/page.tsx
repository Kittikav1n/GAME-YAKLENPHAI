import { Suspense } from "react";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { LobbyHero } from "@/app/_components/lobby-hero";
import { GameList } from "@/app/_components/game-list";
import { JoinRoom } from "@/app/_components/join-room";
import { MyRoom } from "@/app/_components/my-room";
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
    return (
        <main className="relative isolate mx-auto flex min-h-dvh max-w-[1440px] flex-col justify-between gap-7 px-4 py-5 md:px-8 lg:gap-8 lg:py-7 xl:px-12">

            <div className="fixed inset-0 -z-10 bg-[url('/ylp/lobby-background.png')] bg-cover bg-center bg-no-repeat">
                <div className="absolute inset-0 bg-linear-to-b from-black/35 via-black/30 to-black/50" />
            </div>

            <LobbyNavbar name={session.user.name} />

            <LobbyHero />
            <GameList />

            <div className="grid grid-cols-1 gap-6 md:grid-cols-3 md:gap-4 lg:gap-6">
                <div className="md:col-span-2">
                    <JoinRoom />
                </div>
                <MyRoom />
            </div>
            <div className="border-t border-[#cfcaaa]/40 pt-4 drop-shadow-[0_2px_3px_#000]">
                <GameFooter auth />
            </div>

        </main>
    );
}
