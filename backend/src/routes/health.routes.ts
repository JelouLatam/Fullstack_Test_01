import { Router } from "express";
import { sequelize } from "../config/database";

export const healthRouter = Router();

/**
 * GET /api/health
 * Sirve para comprobar que la API responde y que la base de datos está conectada.
 */
healthRouter.get("/", async (_req, res) => {
  let database: "connected" | "disconnected" = "connected";

  try {
    await sequelize.authenticate();
  } catch {
    database = "disconnected";
  }

  res.status(database === "connected" ? 200 : 503).json({
    status: database === "connected" ? "ok" : "degraded",
    database,
    uptime: Math.round(process.uptime()),
    timestamp: new Date().toISOString(),
  });
});
