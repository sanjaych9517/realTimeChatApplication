import "dotenv/config";
import express from "express";
import cookieParser from "cookie-parser";
import cors from "cors";
import connectDB from "./config/database.js";
import userRoute from "./routes/userRoute.js";
import messageRoute from "./routes/messageRoute.js";
import { app, server } from "./socket/socket.js";
import "dotenv/config";
import dotenv from "dotenv";


if (process.env.NODE_ENV !== "production") {
  await import("dotenv/config");
}

dotenv.config();
// DNS configuration
dns.setServers(["8.8.8.8", "8.8.4.4"]);

const PORT = process.env.PORT || 5000;

app.set("trust proxy", 1);

const normalizedClientUrl = process.env.CLIENT_URL
  ? process.env.CLIENT_URL.replace(/\/+$/, "")
  : "";

const allowedOrigins = [
  "http://localhost:5173",
  normalizedClientUrl,
  "https://insta-clone-steel-tau.vercel.app",
].filter(Boolean);

app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(cookieParser());

const corsOptions = {
  origin: (origin, callback) => {
    const normalizedOrigin = origin ? origin.replace(/\/+$/, "") : "";
    if (!origin || allowedOrigins.includes(normalizedOrigin)) {
      callback(null, true);
    } else {
      callback(new Error("Not allowed by CORS"));
    }
  },
  credentials: true,
};

app.use(cors(corsOptions));

app.get("/", (req, res) => {
  res.send("Chat Application Backend Running");
});

app.use("/api/v1/user", userRoute);
app.use("/api/v1/message", messageRoute);

const startServer = async () => {
  try {
    await connectDB();

    server.listen(PORT, () => {
      console.log(`Server is listening on ${PORT}`);
    });
  } catch (error) {
    console.log("Server Error:", error);
  }
};

startServer();
