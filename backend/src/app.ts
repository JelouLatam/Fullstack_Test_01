import dotenv from "dotenv";
dotenv.config();

import express, {
  type Request,
  type Response,
  type NextFunction,
} from "express";
import cors from "cors";
import helmet from "helmet";
import { AppDataSource } from "./config/database";
import swaggerSetup from "./config/swagger";
import { getEnv, getEnvNumber, isDevelopment, isTest } from "./utils/env";
import { generalLimiter } from "./middleware/rateLimiter";
import {
  REQUEST_LIMITS,
  HTTP_MESSAGES,
  SERVER_MESSAGES,
} from "./config/constants";
import { logger } from "./utils/logger";

const app = express();
const PORT = getEnvNumber("PORT");

// Middleware
app.use(helmet());
app.use(
  cors({
    origin: getEnv("FRONTEND_URL"),
    credentials: true,
  })
);
app.use(express.json({ limit: REQUEST_LIMITS.JSON_SIZE }));
app.use(
  express.urlencoded({ extended: true, limit: REQUEST_LIMITS.URL_ENCODED_SIZE })
);

// Rate limiting
app.use("/api", generalLimiter);

swaggerSetup(app);

// Health check
app.get("/health", (req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

// API routes
import authRoutes from "./routes/authRoutes";
import twoFactorRoutes from "./routes/twoFactorRoutes";
import passwordResetRoutes from "./routes/passwordResetRoutes";
import projectRoutes from "./routes/projectRoutes";
import taskRoutes from "./routes/taskRoutes";
import dashboardRoutes from "./routes/dashboardRoutes";
import aiRoutes from "./routes/aiRoutes";
import userRoutes from "./routes/userRoutes";

app.use("/api/auth", authRoutes);
app.use("/api/auth/2fa", twoFactorRoutes);
app.use("/api/auth/password-reset", passwordResetRoutes);
app.use("/api/projects", projectRoutes);
app.use("/api/tasks", taskRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/ai", aiRoutes);
app.use("/api/users", userRoutes);

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    message: HTTP_MESSAGES.NOT_FOUND,
    path: req.path,
  });
});

// Error handler
app.use((err: Error, req: Request, res: Response, _next: NextFunction) => {
  logger.error(
    {
      err,
      path: req.path,
      method: req.method,
      ip: req.ip,
    },
    "Unhandled application error"
  );
  res.status(500).json({
    message: HTTP_MESSAGES.INTERNAL_ERROR,
    ...(isDevelopment() && { error: err.message }),
  });
});

// Initialize database and start server
if (!isTest()) {
  AppDataSource.initialize()
    .then(() => {
      logger.info(SERVER_MESSAGES.DB_CONNECTED);
      const HOST = getEnv("HOST");
      const API_URL = getEnv("API_URL");
      app.listen(PORT, HOST, () => {
        logger.info(`${SERVER_MESSAGES.SERVER_RUNNING} ${API_URL}`);
        logger.info(`${SERVER_MESSAGES.API_DOCS} ${API_URL}/api-docs`);
      });
    })
    .catch((error) => {
      logger.error({ err: error as Error }, SERVER_MESSAGES.DB_ERROR);
      process.exit(1);
    });
}

export default app;
