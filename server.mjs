import { createServer } from "node:http";
import { createHash } from "node:crypto";
import next from "next";
import { Server } from "socket.io";
import nextEnv from "@next/env";
import { PrismaClient } from "@prisma/client";

const { loadEnvConfig } = nextEnv;
loadEnvConfig(process.cwd());

const dev = process.env.NODE_ENV !== "production";
const hostname = process.env.HOSTNAME || (dev ? "localhost" : "0.0.0.0");
const port = Number(process.env.PORT || 3000);

const app = next({ dev, hostname, port });
const handle = app.getRequestHandler();
const prisma = new PrismaClient();

function parseCookies(header = "") {
  return header.split(";").reduce((cookies, part) => {
    const index = part.indexOf("=");
    if (index === -1) return cookies;
    const key = part.slice(0, index).trim();
    const value = part.slice(index + 1).trim();
    if (key) cookies[key] = decodeURIComponent(value);
    return cookies;
  }, {});
}

function hashToken(token) {
  return createHash("sha256").update(token).digest("hex");
}

await app.prepare();

const httpServer = createServer((req, res) => handle(req, res));
const io = new Server(httpServer, {
  serveClient: false,
  pingInterval: 25_000,
  pingTimeout: 20_000,
  maxHttpBufferSize: 1e6,
  cors: false,
});

globalThis.__souzaIO = io;

let onlineAdmins = 0;

io.use(async (socket, next) => {
  try {
    const cookies = parseCookies(socket.handshake.headers.cookie);
    const token = cookies.ss_session;
    if (!token) return next(new Error("unauthorized"));

    const session = await prisma.session.findUnique({
      where: { tokenHash: hashToken(token) },
      include: {
        user: {
          select: { id: true, name: true, role: true },
        },
      },
    });

    if (!session || session.expiresAt <= new Date()) {
      return next(new Error("unauthorized"));
    }

    socket.data.user = session.user;
    return next();
  } catch {
    return next(new Error("unauthorized"));
  }
});

io.on("connection", (socket) => {
  const user = socket.data.user;
  if (!user) return socket.disconnect(true);

  socket.join(`user:${user.id}`);

  if (user.role === "ADMIN") {
    socket.join("admins");
    onlineAdmins += 1;
    io.emit("chat:presence", { online: true });
  } else {
    socket.emit("chat:presence", { online: onlineAdmins > 0 });
  }

  socket.on("disconnect", () => {
    if (user.role === "ADMIN") {
      onlineAdmins = Math.max(0, onlineAdmins - 1);
      if (onlineAdmins === 0) io.emit("chat:presence", { online: false });
    }
  });
});

httpServer.listen(port, hostname, () => {
  console.log(`> Souza Store Online em http://${hostname}:${port} (${dev ? "dev" : "produção"})`);
});

async function shutdown() {
  io.close();
  httpServer.close();
  await prisma.$disconnect();
  process.exit(0);
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
