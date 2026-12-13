import cors from "cors";
import express from "express";
import helmet from "helmet";
import { env } from "./config/env";
import { errorHandler, notFound } from "./middlewares/errorHandler";
import { apiLimiter } from "./middlewares/rateLimit";
import { authRouter } from "./routes/auth.routes";
import { projectRouter } from "./routes/project.routes";
import { docsRouter } from "./routes/docs.routes";
import { healthRouter } from "./routes/health.routes";

/**
 * Aquí SOLO se arma la aplicación Express (middlewares y rutas).
 * El arranque del servidor está en server.ts. Separarlos permite que los tests
 * importen `app` sin abrir un puerto de red.
 */
export const app = express();

// La documentación va antes del helmet global porque necesita una CSP más permisiva.
app.use("/api/docs", docsRouter);
app.use(helmet()); // encabezados HTTP de seguridad
// Solo los orígenes autorizados (el frontend) pueden llamar a la API desde el navegador.
// CORS_ORIGIN admite varios separados por coma, por ejemplo: http://localhost:5173,http://127.0.0.1:5173
const allowedOrigins = env.CORS_ORIGIN.split(",").map((origin) => origin.trim());
app.use(cors({ origin: allowedOrigins }));
app.use(express.json({ limit: "100kb" })); // lee el cuerpo JSON de las peticiones

app.use("/api", apiLimiter);
app.use("/api/health", healthRouter);
app.use("/api/auth", authRouter);
app.use("/api/projects", projectRouter);

// Siempre al final: primero "ruta no encontrada" y luego el manejador de errores
app.use(notFound);
app.use(errorHandler);
