// Load environment variables first
import dotenv from "dotenv";
dotenv.config();

import type { Express } from "express";
import swaggerJsdoc from "swagger-jsdoc";
import swaggerUi from "swagger-ui-express";
import path from "path";
import { getEnv, isProduction } from "../utils/env";

const options: swaggerJsdoc.Options = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: getEnv("SWAGGER_TITLE"),
      version: getEnv("SWAGGER_VERSION"),
      description: getEnv("SWAGGER_DESCRIPTION"),
      contact: {
        name: "API Support",
      },
    },
    servers: [
      {
        url: getEnv("API_URL"),
        description: isProduction() ? "Production server" : "Development server",
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: "http",
          scheme: "bearer",
          bearerFormat: "JWT",
        },
      },
    },
    security: [
      {
        bearerAuth: [],
      },
    ],
  },
  apis: [
    process.env.NODE_ENV === "production"
      ? path.join(__dirname, "../routes/**/*.js")
      : path.join(__dirname, "../../src/routes/**/*.ts"),
    process.env.NODE_ENV === "production"
      ? path.join(__dirname, "../controllers/**/*.js")
      : path.join(__dirname, "../../src/controllers/**/*.ts"),
  ],
};

const swaggerSpec = swaggerJsdoc(options);

const swaggerSetup = (app: Express): void => {
  app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));
  app.get("/api-docs.json", (req, res) => {
    res.setHeader("Content-Type", "application/json");
    res.send(swaggerSpec);
  });
};

export default swaggerSetup;
