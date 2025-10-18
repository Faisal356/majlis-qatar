"use client";

import { create } from "zustand";
import { io } from "socket.io-client";
import useActionStore from "./useActionStore";

const SOCKET_URL = process.env.NEXT_PUBLIC_SOCKET_URL;

const useSocketStore = create((set, get) => ({
  socket: null,
  isConnected: false,

  connectSocket: () => {
    if (get().socket) return; // Prevent duplicate sockets

    const socket = io(SOCKET_URL, {
      transports: ["websocket"],
      reconnection: true,
      reconnectionAttempts: Infinity,
      reconnectionDelay: 1000,
    });

    socket.on("connect", () => {
      console.log("✅ Socket connected:", socket.id);
      set({ isConnected: true, socket });

      // Reattach event listeners on reconnect
      useActionStore.getState().listenToSocketUpdates();
    });

    socket.on("disconnect", (reason) => {
      console.log("❌ Socket disconnected:", reason);
      set({ isConnected: false, socket: null });
    });

    socket.on("connect_error", (err) => {
      console.warn("⚠️ Socket connection error:", err.message);
    });
  },

  disconnectSocket: () => {
    const socket = get().socket;
    if (socket) {
      socket.disconnect();
      set({ socket: null, isConnected: false });
    }
  },
}));

export default useSocketStore;
