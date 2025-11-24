import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { connectDB } from "./config/db";
import authRoutes from "./modules/auth/auth.routes";
import projectRoutes from "./modules/projects/project.routes";
import taskRoutes from "./modules/tasks/task.routes";
import userRoutes from "./modules/users/user.routes";
import { Server as SocketServer } from "socket.io";
import http from "http";
import swaggerUi from "swagger-ui-express";
import { swaggerSpec } from "./config/swagger";

dotenv.config({ quiet: true });
connectDB();

const app = express();
const server = http.createServer(app);

export const io = new SocketServer(server, {
  cors: { origin: "*" },
});

io.on("connection", (socket) => {
  console.log("[Socket] Client connected:", socket.id);

  socket.on("join", (userId) => {
    console.log("[Socket] User joining room:", userId, "Socket ID:", socket.id);
    socket.join(userId);
  });

  socket.on("disconnect", () => {
    console.log("[Socket] Client disconnected:", socket.id);
  });
});

app.use(cors());
app.use(express.json());

app.use("/api/auth", authRoutes);
app.use("/api/projects", projectRoutes);
app.use("/api/tasks", taskRoutes);
app.use("/api/users", userRoutes);
app.use("/docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

app.get("/", (_, res) => {
  res.json({ message: "API Running" });
});

const PORT = process.env.PORT || 3000;

server.listen(PORT, () => {
  console.log("Server running on port", PORT);
});
