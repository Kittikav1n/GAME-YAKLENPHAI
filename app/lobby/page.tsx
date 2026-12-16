import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { Suspense } from "react";

import { LogoutButton } from "@/app/_components/logout-button";

export default function LobbyPage() {
    return (
        <Suspense fallback = {<p>กำลังโหลด...</p>}>
            <LobbyContent />
        </Suspense>
    );
}


async function LobbyContent(){
    const session = await auth.api.getSession({
        headers: await headers(),
    });

    if (!session){
        redirect("/login");
    }

    return (
        <main>
            <h1>Lobby Page</h1>
            <p>ยินดีตอนรับ : {session.user.name}</p>
            <p>Email : {session.user.email}</p>

            <LogoutButton/>
        </main>
    )
}