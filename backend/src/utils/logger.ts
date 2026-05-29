import pino from "pino";
import { getEnvWithDefault, isDevelopment } from "./env";

/**
 * Pino logger configuration
 */
const loggerConfig: pino.LoggerOptions = {
  level: getEnvWithDefault("LOG_LEVEL", "info"),
  transport: isDevelopment()
    ? {
        target: "pino-pretty",
        options: {
          colorize: true,
          translateTime: "SYS:standard",
          ignore: "pid,hostname",
        },
      }
    : undefined,
  formatters: {
    level: (label) => {
      return { level: label.toUpperCase() };
    },
  },
};

/**
 * Application logger instance
 */
export const logger = pino(loggerConfig);
