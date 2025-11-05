import { useEffect } from "react";
import { io } from "socket.io-client";

const socket = io("http://localhost:5000"); // update to backend URL in production

export const useSocket = (fetchRequests) => {
  useEffect(() => {
    socket.on("swapRequestCreated", (data) => {
      console.log("📩 New swap request:", data);
      fetchRequests();
    });

    socket.on("swapRequestUpdated", (data) => {
      console.log("🔄 Swap request updated:", data);
      fetchRequests();
    });

    return () => {
      socket.disconnect();
    };
  }, [fetchRequests]);
};
