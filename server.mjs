import { BroadcastChannel } from "node:worker_threads";
import { createServer } from "node:http";
import next from "next";
import { Server } from "socket.io";

const port = Number(process.env.PORT || 3000);
const dev = process.env.NODE_ENV !== "production";
const app = next({ dev, port });
await app.prepare();

const http = createServer(app.getRequestHandler());
const io = new Server(http, {
  serveClient: false,
  maxHttpBufferSize: 16384,
  allowRequest(req, done) {
    const origin = req.headers.origin;
    try {
      const allowed = process.env.BETTER_AUTH_URL;
      done(null, !origin || (allowed
        ? new URL(allowed).origin === origin
        : new URL(origin).host === req.headers.host));
    } catch {
      done(null, false);
    }
  },
});

io.use(async (socket, next) => {
  try {
    // Only the local Better Auth handler determines the recipient.
    const response = await fetch(`http://127.0.0.1:${port}/api/auth/get-session`, {
      headers: { cookie: socket.request.headers.cookie || "" },
      redirect: "error",
      signal: AbortSignal.timeout(10000),
    });
    if (!response.ok) throw new Error();
    const session = await response.json();
    if (!session?.user?.id) return next(new Error("unauthorized"));
    socket.data.userId = session.user.id;
    next();
  } catch {
    next(new Error("session_unavailable"));
  }
});

io.on("connection", socket => {
  socket.join("user:" + socket.data.userId);
});

// Next and Socket.IO share one Node process. Never send player data on this channel.
const changes = new BroadcastChannel("ylp:rooms-changed");
changes.onmessage = ({ data: userIds }) => {
  io.to(userIds.map(id => "user:" + id)).emit("rooms:changed");
};

http.listen(port, () => console.log(`YAK LEN PHAI http://localhost:${port}`));
