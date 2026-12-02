"use client";

import { useEffect, useState } from "react";
import { io, type Socket } from "socket.io-client";

export function useChatSocket(enabled: boolean) {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [online, setOnline] = useState(false);

  useEffect(() => {
    if (!enabled) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- encerra a conexão quando o chat fica desabilitado
      setSocket(null);
      return;
    }

    const instance = io({
      path: "/socket.io",
      withCredentials: true,
      transports: ["websocket", "polling"],
      reconnection: true,
      reconnectionDelay: 800,
    });

    instance.on("chat:presence", (payload: { online?: boolean }) => {
      setOnline(Boolean(payload?.online));
    });

    instance.on("connect_error", () => setOnline(false));

    setSocket(instance);

    return () => {
      instance.disconnect();
      setSocket(null);
    };
  }, [enabled]);

  return { socket, online };
}
