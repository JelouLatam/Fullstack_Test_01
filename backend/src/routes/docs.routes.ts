import { Router } from "express";
import helmet from "helmet";
import swaggerUi from "swagger-ui-express";
import { openapi } from "../docs/openapi";

export const docsRouter = Router();

// Swagger UI usa scripts en línea; relajamos la CSP SOLO en esta ruta, el resto de la API la mantiene.
docsRouter.use(helmet({ contentSecurityPolicy: false }));
docsRouter.get("/openapi.json", (_req, res) => {
  res.json(openapi);
});
docsRouter.use("/", swaggerUi.serve, swaggerUi.setup(openapi, { customSiteTitle: "Project Management API" }));
