import { AppDataSource } from "../config/database";
import { logger } from "../utils/logger";

async function runMigrations() {
  try {
    logger.info("Initializing database connection...");
    await AppDataSource.initialize();

    logger.info("Running migrations...");
    const migrations = await AppDataSource.runMigrations();

    if (migrations.length === 0) {
      logger.info("No pending migrations.");
    } else {
      logger.info(
        { migrations: migrations.map((m) => m.name) },
        `${migrations.length} migration(s) executed:`
      );
    }

    await AppDataSource.destroy();
    logger.info("Database connection closed.");
    process.exit(0);
  } catch (error) {
    logger.error({ err: error as Error }, "Error running migrations");
    if (AppDataSource.isInitialized) {
      await AppDataSource.destroy();
    }
    process.exit(1);
  }
}

runMigrations();

