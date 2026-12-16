"use client"

import { authClient } from "@/lib/auth-client";
import { useRouter } from "next/navigation";

export function LogoutButton(){
    const router = useRouter();

  async function handleLogout() {
        const { error } = await authClient.signOut();
        if (error) {
            alert("ออกจากระบบไม่สำเร็จ");
            return;
        }
        router.replace("/login");
    }
    return (
        <button type="button" onClick={handleLogout}>
            ออกจากระบบ
        </button>
    )
}

