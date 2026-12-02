import "server-only";

type RealtimeServer = {
  to: (room: string | string[]) => {
    emit: (event: string, payload: unknown) => void;
  };
  emit: (event: string, payload: unknown) => void;
};

function getIo() {
  return (globalThis as typeof globalThis & { __souzaIO?: RealtimeServer }).__souzaIO;
}

export function emitChatEvent(
  event: string,
  payload: unknown,
  rooms: string[],
) {
  const io = getIo();
  if (!io) return;
  for (const room of rooms) {
    io.to(room).emit(event, payload);
  }
}

export function emitToAll(event: string, payload: unknown) {
  getIo()?.emit(event, payload);
}
