"use client";

import { useState } from "react";

export function SoundToggle() {
  const [enabled, setEnabled] = useState(true);

  return (
    <button
      type="button"
      className="sound-toggle"
      aria-label="เสียง"
      aria-pressed={enabled}
      onClick={() => setEnabled(!enabled)}
    >
      <span aria-hidden="true">เสียง {enabled ? "เปิด" : "ปิด"}</span>
    </button>
  );
}
