import { createContext, useContext, useEffect, useState } from "react";
import type { ReactNode } from "react";
import { io } from "socket.io-client";
import type { Socket } from "socket.io-client";
import { authService } from "../services/authService";

interface SocketContextType {
  socket: Socket | null;
  isConnected: boolean;
  reconnect: () => void; //manual reconnect
}

const SocketContext = createContext<SocketContextType>({
  socket: null,
  isConnected: false,
  reconnect: () => {},
});

export const useSocket = () => {
  return useContext(SocketContext);
};

export const SocketProvider = ({ children }: { children: ReactNode }) => {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [reconnectTrigger, setReconnectTrigger] = useState(0); //Trigger for reconnection

  const reconnect = () => {
    console.log("🔄 Manual reconnect triggered");
    setReconnectTrigger((prev) => prev + 1);
  };

  // Expose reconnect globally
  useEffect(() => {
    (window as any).reconnectSocket = reconnect;
    return () => {
      delete (window as any).reconnectSocket;
    };
  }, []);

  useEffect(() => {
    console.log("SocketProvider effect running! Trigger:", reconnectTrigger);

    // Clean up old socket if it exists
    if (socket) {
      console.log("Cleaning up old socket before reconnecting");
      socket.close();
      setSocket(null);
      setIsConnected(false);
    }

    if (!authService.isAuthenticated()) {
      console.log("User is NOT authenticated, skip socket connection");
      return;
    }

    console.log("🔌 Attempting to connect socket...");
    const token = authService.getToken();
    const userId = authService.getUserId();

    console.log("🎫 Token:", token);
    console.log("👤 User ID:", userId);

    if (!userId || !token) {
      console.error("NO userId or token found in localStorage!");
      return;
    }

    // Socket connect - Send BOTH token and userId
    const newSocket = io("http://localhost:3001", {
      auth: {
        token,
        userId,
      },
      autoConnect: true,
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000,
      timeout: 10000,
    });

    // Listen for successful connection
    newSocket.on("connect", () => {
      console.log("✅ Socket connected!!!", newSocket.id);
      setIsConnected(true);
    });

    // Listen for disconnection
    newSocket.on("disconnect", () => {
      console.log("❌ Socket DISCONNECTED", newSocket.id);
      setIsConnected(false);
    });

    // Listen for connection error
    newSocket.on("connect_error", (error: Error) => {
      console.log("SOCKET CONNECTION ERROR:", error.message);
    });

    // Save socket state
    setSocket(newSocket);

    // Clean up when component unmounts or reconnectTrigger changes
    return () => {
      console.log("Cleaning up socket connection");
      newSocket.close();
    };
  }, [reconnectTrigger]); // Only depend on reconnectTrigger

  return (
    // FIXED: Added 'reconnect' to the value - this was missing!
    <SocketContext.Provider value={{ socket, isConnected, reconnect }}>
      {children}
    </SocketContext.Provider>
  );
};
