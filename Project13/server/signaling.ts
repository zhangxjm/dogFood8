import express from "express";
import http from "http";
import { Server } from "socket.io";
import cors from "cors";

const PORT = parseInt(process.env.SIGNALING_PORT || "3001");

async function start() {
  const app = express();
  app.use(cors({ origin: "*" }));
  app.use(express.json());

  app.get("/health", (req, res) => {
    res.json({ ok: true, server: "signaling", uptime: process.uptime() });
  });

  const server = http.createServer(app);
  const io = new Server(server, {
    cors: { origin: "*", methods: ["GET", "POST"] },
    maxHttpBufferSize: 10 * 1024 * 1024
  });

  const rooms = new Map<string, Map<string, { id: string; name: string; role: string; avatar: string; muted: boolean; videoOn: boolean; position?: any; gesture?: string }>>();

  io.on("connection", (socket) => {
    let currentRoom: string | null = null;
    let userInfo: { name: string; role: string; avatar: string } | null = null;

    socket.on("join_room", async (data: { roomId: string; name: string; role: string; avatar: string }) => {
      currentRoom = data.roomId;
      userInfo = { name: data.name, role: data.role, avatar: data.avatar };
      socket.join(data.roomId);
      if (!rooms.has(data.roomId)) rooms.set(data.roomId, new Map());
      rooms.get(data.roomId)!.set(socket.id, {
        id: socket.id, name: data.name, role: data.role, avatar: data.avatar,
        muted: false, videoOn: true
      });
      const participants = Array.from(rooms.get(data.roomId)!.values());
      io.to(data.roomId).emit("room_state", { participants, count: participants.length });
      socket.to(data.roomId).emit("user_joined", { id: socket.id, ...userInfo });
    });

    socket.on("offer", (data: { to: string; offer: any }) => {
      socket.to(data.to).emit("offer", { from: socket.id, offer: data.offer });
    });

    socket.on("answer", (data: { to: string; answer: any }) => {
      socket.to(data.to).emit("answer", { from: socket.id, answer: data.answer });
    });

    socket.on("ice_candidate", (data: { to: string; candidate: any }) => {
      socket.to(data.to).emit("ice_candidate", { from: socket.id, candidate: data.candidate });
    });

    socket.on("toggle_mute", (muted: boolean) => {
      if (!currentRoom || !rooms.has(currentRoom)) return;
      const p = rooms.get(currentRoom)!.get(socket.id);
      if (p) { p.muted = muted; rooms.get(currentRoom)!.set(socket.id, p); }
      io.to(currentRoom).emit("user_mute_changed", { id: socket.id, muted });
    });

    socket.on("toggle_video", (videoOn: boolean) => {
      if (!currentRoom || !rooms.has(currentRoom)) return;
      const p = rooms.get(currentRoom)!.get(socket.id);
      if (p) { p.videoOn = videoOn; rooms.get(currentRoom)!.set(socket.id, p); }
      io.to(currentRoom).emit("user_video_changed", { id: socket.id, videoOn });
    });

    socket.on("update_position", (position: any) => {
      if (!currentRoom || !rooms.has(currentRoom)) return;
      const p = rooms.get(currentRoom)!.get(socket.id);
      if (p) { p.position = position; rooms.get(currentRoom)!.set(socket.id, p); }
      socket.to(currentRoom).emit("user_position", { id: socket.id, position });
    });

    socket.on("update_gesture", (gesture: string) => {
      if (!currentRoom || !rooms.has(currentRoom)) return;
      const p = rooms.get(currentRoom)!.get(socket.id);
      if (p) { p.gesture = gesture; rooms.get(currentRoom)!.set(socket.id, p); }
      io.to(currentRoom).emit("user_gesture", { id: socket.id, gesture });
    });

    socket.on("chat_message", (msg: { text: string }) => {
      if (!currentRoom || !userInfo) return;
      io.to(currentRoom).emit("chat_message", {
        id: socket.id, name: userInfo.name, avatar: userInfo.avatar,
        text: msg.text, time: Date.now()
      });
    });

    socket.on("raise_hand", () => {
      if (!currentRoom || !userInfo) return;
      io.to(currentRoom).emit("hand_raised", { id: socket.id, name: userInfo.name, avatar: userInfo.avatar });
    });

    socket.on("whiteboard_draw", (drawData: any) => {
      if (!currentRoom) return;
      socket.to(currentRoom).emit("whiteboard_draw", drawData);
    });

    socket.on("quiz_start", (quizData: any) => {
      if (!currentRoom) return;
      io.to(currentRoom).emit("quiz_started", quizData);
    });

    socket.on("quiz_submit", (data: any) => {
      if (!currentRoom) return;
      io.to(currentRoom).emit("quiz_submitted", { id: socket.id, name: userInfo?.name, ...data });
    });

    socket.on("tool_state", (state: any) => {
      if (!currentRoom) return;
      io.to(currentRoom).emit("tool_state_updated", { id: socket.id, ...state });
    });

    socket.on("screen_share_start", () => {
      if (!currentRoom) return;
      io.to(currentRoom).emit("screen_share_started", { id: socket.id, name: userInfo?.name });
    });

    socket.on("screen_share_end", () => {
      if (!currentRoom) return;
      io.to(currentRoom).emit("screen_share_ended", { id: socket.id });
    });

    socket.on("disconnect", () => {
      if (currentRoom && rooms.has(currentRoom)) {
        rooms.get(currentRoom)!.delete(socket.id);
        const remaining = Array.from(rooms.get(currentRoom)!.values());
        io.to(currentRoom).emit("room_state", { participants: remaining, count: remaining.length });
        io.to(currentRoom).emit("user_left", { id: socket.id });
        if (remaining.length === 0) rooms.delete(currentRoom);
      }
    });
  });

  server.listen(PORT, () => {
    console.log(`[Signaling] WebRTC signaling server running on port ${PORT}`);
  });
}

start().catch(console.error);
