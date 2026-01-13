import { Server, Socket } from "socket.io";
import jwt from "jsonwebtoken";

interface AuthenticatedSocket extends Socket {

  userId?: number;
  email?: string;

}

interface JWTPayload {

  sub: string;
  iat: number;
  exp: number;
  
}

// Store online users (userId -> socketId)
const onlineUsers = new Map<number, string>();

// Base64 decode the secret (same as Java backend)
const getDecodedSecret = (): Buffer => {

  const base64Secret = process.env.JWT_SECRET!;
  return Buffer.from(base64Secret, "base64");

};

export function setupSocketHandlers(io: Server) {

  // Authentication middleware
  io.use((socket: AuthenticatedSocket, next) => {
    const token = socket.handshake.auth.token;
    const userId = socket.handshake.auth.userId;

    console.log("!!! AUTH DEBUG !!!");
    console.log("JWT_SECRET from env:", process.env.JWT_SECRET);
    console.log("Token received:", token?.substring(0, 50) + "...");
    console.log("UserId received:", userId);

    if (!token) {
      console.log("Connection rejected: NO token provided");
      return next(new Error("Authentication error: NO token"));
    }

    if (!userId) {
      console.log("Connection rejected: NO userId provided");
      return next(new Error("Authentication error: NO userId"));
    }

    try {

      // Decode the secret just like Java does
      const decodedSecret = getDecodedSecret();

      // Verify JWT
      const decoded = jwt.verify(token, decodedSecret) as JWTPayload;

      // Attach user info to socket
      socket.userId = Number(userId);
      socket.email = decoded.sub;

      console.log(
        `User AUTHENTICATED: ${socket.email} (ID: ${socket.userId})`
      );
      next();
    } catch (err) {

      console.log("Connection rejected: Invalid token!");
      console.log("Error:", err);
      return next(new Error("Authentication error: Invalid token"));

    }
  });

  // Connection event
  io.on("connection", (socket: AuthenticatedSocket) => {
    console.log(`User connected: ${socket.email} (${socket.id})`);

    // Add user to online users
    if (socket.userId) {
      onlineUsers.set(socket.userId, socket.id);
      io.emit("user_online", { userId: socket.userId });
    }

    // Listen for send_message event
    socket.on("send_message", async (data) => {
      console.log(`💬 Message from ${socket.email}:`, data);

      try {
        // 1. Save message to Java backend database
        const savedMessage = await fetch(
          "http://backend:9090/api/chat/messages",
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${socket.handshake.auth.token}`,
            },
            body: JSON.stringify({
              chatId: data.chatId,
              recipientId: data.recipientId,
              content: data.content,
              fileUrl: data.fileUrl || null,
              fileType: data.fileType || null,
            }),
          }
        ).then((res) => res.json());

        console.log(`💾 Message saved to database:`, savedMessage);

        // 2. Send to recipient if online
        const recipientSocketId = onlineUsers.get(data.recipientId);
        if (recipientSocketId) {
          io.to(recipientSocketId).emit("new_message", savedMessage);
          console.log(`📨 Delivered to user ${data.recipientId}`);
        } else {
          console.log(`📭 User ${data.recipientId} offline`);
        }

        // 3. Confirm to sender with database message (has ID, timestamp, etc.)
        socket.emit("new_message", savedMessage);
      } catch (error) {
        console.error("Error handling message:", error);
        socket.emit("error", { message: "Failed to send message" });
      }
    });

    // Typing indicators
    socket.on("start_typing", (data) => {
      const recipientSocketId = onlineUsers.get(data.recipientId);

      if (recipientSocketId) {
        io.to(recipientSocketId).emit("user_typing", {
          userId: socket.userId,
          chatId: data.chatId,
        });
      }
    });

    socket.on("stop_typing", (data) => {
      const recipientSocketId = onlineUsers.get(data.recipientId);

      if (recipientSocketId) {
        io.to(recipientSocketId).emit("user_stopped_typing", {
          userId: socket.userId,
          chatId: data.chatId,
        });
      }
    });


    
    // Disconnect
    socket.on("disconnect", () => {
      console.log(`User disconnected: ${socket.email}`);

      if (socket.userId) {
        onlineUsers.delete(socket.userId);
        io.emit("user_offline", { userId: socket.userId });
      }
    });
  });
}
