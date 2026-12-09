import Link from "next/link";
import { GameFooter, GameLogo, StreetScene } from "./_components/game-brand";
import { SoundToggle } from "./_components/sound-toggle";

export default function HomeLogin() {
  return (
    <div className="game-screen home-screen">
      <StreetScene />
      <header className="game-header">
        <p className="home-brand"><strong>YLP</strong><span>วงไพ่ประจำเอซีเอส</span></p>
        <SoundToggle />
      </header>

      <main className="home-main">
        <h1><GameLogo /></h1>
        <p className="home-tagline">ไพ่พร้อม เพื่อนพร้อม... คุณพร้อมหรือยัง?</p>
        <nav className="home-menu" aria-label="เมนูเข้าเกม">
          <Link className="menu-button" href="/login">เข้าสู่ระบบ</Link>
          <Link className="menu-button menu-button--cream" href="/register">สมัครสมาชิก</Link>
        </nav>
        <p className="home-caption">นั่งล้อมวง แล้วเริ่มตาใหม่ด้วยกัน</p>
      </main>

      <GameFooter />
    </div>
  );
}
