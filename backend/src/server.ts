import { app } from "./app";
import { connectDatabase } from "./config/database";
import { env } from "./config/env";
import { syncDatabase } from "./models";

async function start(): Promise<void> {
  try {
    await connectDatabase();
    console.log(`Base de datos conectada (${env.DB_HOST}:${env.DB_PORT}/${env.DB_NAME})`);
    await syncDatabase(); // crea las tablas si no existen
  } catch (error) {
    const reason = error instanceof Error ? error.message : String(error);
    console.error("No se pudo conectar a la base de datos:", reason);
    console.error("Revisa que MySQL esté encendido (docker compose up -d db) y que backend/.env coincida con docker-compose.yml.");
    process.exit(1);
  }

  app.listen(env.PORT, () => {
    console.log(`Servidor escuchando en http://localhost:${env.PORT}`);
    console.log(`Prueba: http://localhost:${env.PORT}/api/health`);
  });
}

void start();
