"use client";

import { useEffect, useEffectEvent, useState } from "react";
import { io } from "socket.io-client";

export function useRoomUpdates(refresh: () => void) {
  const [online, setOnline] = useState(false);
  const sync = useEffectEvent(() => {
    if (!document.hidden) refresh();
  });

  useEffect(() => {
    const socket = io({ autoConnect: false });
    socket.on("connect", () => {
      setOnline(true);
      sync(); // Catch changes between rendering and connecting, including reconnects.
    });
    socket.on("disconnect", () => setOnline(false));
    socket.on("rooms:changed", sync);
    socket.connect();

    const fallback = window.setInterval(() => {
      if (socket.connected || document.hidden) return;
      sync();
      if (!socket.active) socket.connect();
    }, 5000);
    document.addEventListener("visibilitychange", sync);
    return () => {
      window.clearInterval(fallback);
      document.removeEventListener("visibilitychange", sync);
      socket.off();
      socket.disconnect();
    };
  }, []);

  return online;
}
