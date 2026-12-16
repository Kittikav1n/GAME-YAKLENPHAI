import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import Link from "next/link";
import { AuthForm } from "./auth-form";
import { GameFooter, GameLogo, StreetScene } from "./game-brand";

type AuthScreenProps = {mode: "login" | "register"};

export function AuthScreen({ mode } : AuthScreenProps){
  return(
    <Suspense fallback = {<p>กำลังโหลด...</p>}>
      <AuthContent mode = {mode}/>
    </Suspense>
  );
}

async function AuthContent({ mode } : AuthScreenProps) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (session){
    redirect("/lobby");
  }


  const isLogin = mode === "login";

  return (
    <div className="game-screen auth-screen">
      <StreetScene dimmed />
      <header className="game-header">
        <Link className="back-link" href="/">กลับหน้าแรก</Link>
        <span className="auth-label" lang="en">{isLogin ? "LOGIN" : "REGISTER"}</span>
      </header>

      <main className="auth-main">
        <div className="auth-brand">
          <GameLogo auth />
          <p className="auth-tagline">กลับเข้าวงที่คุ้นเคย</p>
          <p className="auth-caption">ไพ่พร้อม เพื่อนพร้อม เหลือแค่คุณ</p>
        </div>
        <section className="auth-panel" aria-labelledby="auth-title">
          <h1 id="auth-title">{isLogin ? "เข้าสู่ระบบ" : "สมัครสมาชิก"}</h1>
          {isLogin && <p className="auth-intro">ยินดีต้อนรับกลับมาล้อมวง</p>}
          <AuthForm mode={mode} />
          <p className="switch-flow">
            {isLogin ? "ยังไม่มีบัญชี?" : "มีบัญชีอยู่แล้ว?"}
            <Link href={isLogin ? "/register" : "/login"}>
              {isLogin ? "สมัครสมาชิก" : "เข้าสู่ระบบ"}
            </Link>
          </p>
        </section>
      </main>

      <GameFooter auth />
    </div>
  );
}
