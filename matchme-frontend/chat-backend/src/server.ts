import express from "express";
import { createServer } from "http";
import { Server } from "socket.io";
import cors from "cors";
import dotenv from "dotenv";
import { setupSocketHandlers } from "./socket.js";

dotenv.config();

const app = express();
const httpServer = createServer(app);

// CORS configuration

app.use(
  cors({
    origin: process.env.FRONTEND_URL || "http://localhost:5173",
    credentials: true,
  })
);

app.use(express.json());

// Socket.io setup with CORS

const io = new Server(httpServer, {
  cors: {
    origin: process.env.FRONTEND_URL || "http://localhost:5173",
    credentials: true,
    methods: ["GET", "POST"],
  },
});

// Setup socket event handlers

setupSocketHandlers(io);

// Health check endpoint

app.get("/health", (req, res) => {
  res.json({
    status: "Chat server running!",
    timestamp: new Date().toISOString(),
  });
});

// Start server

const PORT = process.env.PORT || 3000;
httpServer.listen(PORT, () => {
  console.log(`🚀 Chat server running on port ${PORT}`);
  console.log(`📡 Socket.io ready for connections`);
});
