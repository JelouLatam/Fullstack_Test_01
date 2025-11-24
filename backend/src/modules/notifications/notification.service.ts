import { io } from "../../server";

class NotificationService {
  sendToUser(userId: string, notification: any) {
    io.to(userId).emit("notification", notification);
  }
}

export const Notification = new NotificationService();
