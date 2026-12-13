import { Sequelize } from "sequelize";
import { env } from "./env";

/**
 * Conexión única a la base de datos (Sequelize es el ORM: nos deja trabajar con
 * tablas como si fueran clases, parecido al ORM de Django).
 *
 * - En desarrollo y producción usa MySQL.
 * - En los tests usa SQLite en memoria, así `npm test` corre sin necesitar MySQL.
 *   Esta decisión se documenta en TECHNICAL_DECISIONS.md (trade-off: velocidad y
 *   aislamiento frente a probar contra el mismo motor que producción).
 */
export const sequelize =
  env.NODE_ENV === "test"
    ? new Sequelize({ dialect: "sqlite", storage: ":memory:", logging: false })
    : new Sequelize(env.DB_NAME, env.DB_USER, env.DB_PASSWORD, {
        host: env.DB_HOST,
        port: env.DB_PORT,
        dialect: "mysql",
        logging: false,
        // utf8mb4 para guardar tildes, ñ y emojis sin problemas
        define: { charset: "utf8mb4", collate: "utf8mb4_unicode_ci" },
      });

export async function connectDatabase(): Promise<void> {
  await sequelize.authenticate();
}
