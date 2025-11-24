import { io, Socket } from "socket.io-client";

const SOCKET_URL =
  import.meta.env.VITE_API_URL?.replace("/api", "") || "http://localhost:3000";

console.log("[Socket] Initializing with URL:", SOCKET_URL);

export const socket: Socket = io(SOCKET_URL, {
  autoConnect: false,
  reconnection: true,
  reconnectionDelay: 1000,
  reconnectionAttempts: 5,
});

export const connectSocket = (userId: string) => {
  if (!socket.connected) {
    console.log("[Socket] Connecting and joining room:", userId);
    socket.connect();
    socket.emit("join", userId);
  } else {
    console.log("[Socket] Already connected");
  }
};

export const disconnectSocket = () => {
  if (socket.connected) {
    console.log("[Socket] Disconnecting");
    socket.disconnect();
  }
};
