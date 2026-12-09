export function StreetScene({ dimmed = false }: { dimmed?: boolean }) {
  return (
    <div className={dimmed ? "street-scene street-scene--dimmed" : "street-scene"} aria-hidden="true">
      <div className="street-art" />
      {dimmed && <div className="street-shade" />}
    </div>
  );
}

export function GameLogo({ auth = false }: { auth?: boolean }) {
  return (
    <span className={auth ? "game-logo game-logo--auth" : "game-logo"}>
      <span className="logo-art" aria-hidden="true" />
      <span className="logo-yak">YAK LEN</span>
      <span className="logo-phai">PHAI</span>
      <span className="logo-thai">อยากเล่นไพ่</span>
    </span>
  );
}

export function GameFooter({ auth = false }: { auth?: boolean }) {
  return (
    <footer className="game-footer">
      <span>© YAK LEN PHAI</span>
      <span>{auth ? "เอซีเอส · วงไพ่ประจำซอย" : "ความสนุกคุ้นเคย ในซอยบ้านเรา"}</span>
    </footer>
  );
}
