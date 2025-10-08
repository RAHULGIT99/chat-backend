import { Server } from "socket.io";
import http from "http";
import express from "express";

const app = express();
const server = http.createServer(app);

const socketOrigins = ["http://localhost:5173"];

if (process.env.CLIENT_URL) {
  socketOrigins.push(process.env.CLIENT_URL);
}

if (process.env.ADDITIONAL_ALLOWED_ORIGINS) {
  socketOrigins.push(
    ...process.env.ADDITIONAL_ALLOWED_ORIGINS.split(",").map((origin) => origin.trim())
  );
}

const allowAllOrigins = process.env.ALLOW_ALL_ORIGINS === "true";

const io = new Server(server, {
  cors: {
    origin: allowAllOrigins ? true : socketOrigins,
    credentials: true,
  },
});

export function getReceiverSocketId(userId) {
  return userSocketMap[userId];
}

// used to store online users
const userSocketMap = {}; // {userId: socketId}

io.on("connection", (socket) => {
  console.log("A user connected", socket.id, socket.handshake.query);

  const userId = socket.handshake.query.userId;
  if (userId) {
    userSocketMap[userId] = socket.id;
    console.log("[socket] userSocketMap", userSocketMap);
  }

  // io.emit() is used to send events to all the connected clients
  io.emit("getOnlineUsers", Object.keys(userSocketMap));

  socket.on("disconnect", () => {
    console.log("A user disconnected", socket.id);
    delete userSocketMap[userId];
    io.emit("getOnlineUsers", Object.keys(userSocketMap));
  });
});

export function getOnlineUsers() {
  return Object.keys(userSocketMap);
}

export { io, app, server };
