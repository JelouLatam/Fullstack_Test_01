import { useEffect, useState } from "react";
import { socket, connectSocket, disconnectSocket } from "../socket";
import { useAuth } from "./useAuth";

export function useNotifications() {
  const { user } = useAuth();
  const [notifs, setNotifs] = useState<any[]>([]);

  useEffect(() => {
    if (!user) {
      console.log("[Notifications] No user, skipping socket connection");
      return;
    }

    const userId = user._id || user.id;
    console.log("[Notifications] Connecting socket for user:", userId);
    if (!userId) {
      console.error("[Notifications] No user ID found!");
      return;
    }
    connectSocket(userId);

    const handleNotification = (notif: any) => {
      console.log("[Notifications] Received notification:", notif);
      setNotifs((prev) => [notif, ...prev]);
    };

    socket.on("notification", handleNotification);

    socket.on("connect", () => {
      console.log("[Notifications] Socket connected:", socket.id);
    });

    socket.on("disconnect", () => {
      console.log("[Notifications] Socket disconnected");
    });

    return () => {
      console.log("[Notifications] Cleaning up socket listeners");
      socket.off("notification", handleNotification);
      socket.off("connect");
      socket.off("disconnect");
      disconnectSocket();
    };
  }, [user]);

  const clearNotifications = () => setNotifs([]);
  const removeNotification = (index: number) => {
    setNotifs((prev) => prev.filter((_, i) => i !== index));
  };

  return { notifs, clearNotifications, removeNotification };
}
