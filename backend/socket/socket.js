import { Server } from "socket.io";
import http from "http";
import express from "express";

const app = express();
const server = http.createServer(app);
const allowedOrigins = [
  "http://localhost:5173",
  "https://real-time-chat-application-9uoowpr5n-sanjaych9517s-projects.vercel.app",
  process.env.FRONTEND_URL,
].filter(Boolean);

const io = new Server(server, {
  cors: {
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(new Error("Not allowed by CORS"));
      }
    },
    methods: ["GET", "POST"],
    credentials: true,
  },
});

const userSocketMap = {};

export const getReceiverSocketId = (receiverId) => {
  return userSocketMap[String(receiverId)];
};

io.on("connection", (socket) => {
  const rawUserId = socket.handshake.query?.userId;
  const userId =
    rawUserId && rawUserId !== "undefined" && rawUserId !== "null"
      ? String(rawUserId)
      : null;

  if (userId) {
    userSocketMap[userId] = socket.id;
    io.emit("getOnlinesUsers", Object.keys(userSocketMap));
  }

  socket.on("disconnect", () => {
    if (userId && userSocketMap[userId] === socket.id) {
      delete userSocketMap[userId];
      io.emit("getOnlinesUsers", Object.keys(userSocketMap));
    }
  });
});

export { app, server, io };
