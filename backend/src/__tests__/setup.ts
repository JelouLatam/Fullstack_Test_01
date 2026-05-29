// Setup file for tests
// This prevents the server from starting automatically during tests

// Mock environment variables
process.env.NODE_ENV = "test";
process.env.JWT_SECRET = "test-secret";
process.env.JWT_EXPIRES_IN = "24h";
process.env.DB_HOST = "localhost";
process.env.DB_PORT = "3306";
process.env.DB_USERNAME = "test_user";
process.env.DB_PASSWORD = "test_password";
process.env.DB_DATABASE = "test_db";
process.env.FRONTEND_URL = "http://localhost:5173";
process.env.PORT = "3000";
process.env.HOST = "localhost";
process.env.API_URL = "http://localhost:3000";

// Mock database to prevent initialization
jest.mock("../config/database", () => ({
  AppDataSource: {
    initialize: jest.fn().mockResolvedValue(true),
    getRepository: jest.fn(),
    transaction: jest.fn(),
  },
}));

// Mock logger
jest.mock("../utils/logger", () => ({
  logger: {
    info: jest.fn(),
    error: jest.fn(),
    warn: jest.fn(),
    debug: jest.fn(),
  },
}));

