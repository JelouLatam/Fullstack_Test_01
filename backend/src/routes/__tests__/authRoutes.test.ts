import request from "supertest";
import { AppDataSource } from "../../config/database";
import bcrypt from "bcrypt";

// Mock database initialization to prevent server from starting
jest.mock("../../config/database", () => ({
  AppDataSource: {
    initialize: jest.fn().mockResolvedValue(true),
    getRepository: jest.fn(),
  },
}));

// Mock logger to prevent console output during tests
jest.mock("../../utils/logger", () => ({
  logger: {
    info: jest.fn(),
    error: jest.fn(),
    warn: jest.fn(),
    debug: jest.fn(),
  },
}));

// Import app after mocks are set up
import app from "../../app";

const mockUserRepository = {
  findOne: jest.fn(),
  create: jest.fn(),
  save: jest.fn(),
};

(AppDataSource.getRepository as jest.Mock) = jest.fn(() => mockUserRepository);

describe("POST /api/auth/register", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (AppDataSource.getRepository as jest.Mock).mockReturnValue(mockUserRepository);
  });

  it("should register a new user", async () => {
    const userData = {
      name: "Test User",
      email: "test@example.com",
      password: "Test1234!",
    };

    mockUserRepository.findOne.mockResolvedValue(null);
    mockUserRepository.create.mockReturnValue({
      email: userData.email.toLowerCase(),
      name: userData.name,
      password: "hashedPassword",
    });
    mockUserRepository.save.mockResolvedValue({
      id: "user-id",
      email: userData.email.toLowerCase(),
      name: userData.name,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    jest.spyOn(bcrypt, "hash").mockResolvedValue("hashedPassword" as never);

    const response = await request(app)
      .post("/api/auth/register")
      .send(userData)
      .expect(201);

    expect(response.body).toHaveProperty("token");
    expect(response.body).toHaveProperty("user");
    expect(response.body.user.email).toBe(userData.email.toLowerCase());
  });

  it("should return 400 for invalid data", async () => {
    const invalidData = {
      name: "T",
      email: "invalid-email",
      password: "123",
    };

    const response = await request(app)
      .post("/api/auth/register")
      .send(invalidData)
      .expect(400);

    expect(response.body).toHaveProperty("errors");
  });

  it("should return 409 if email already exists", async () => {
    const userData = {
      name: "Test User",
      email: "existing@example.com",
      password: "Test1234!",
    };

    mockUserRepository.findOne.mockResolvedValue({
      id: "existing-user-id",
      email: userData.email,
    });

    const response = await request(app)
      .post("/api/auth/register")
      .send(userData)
      .expect(409);

    expect(response.body).toHaveProperty("message");
  });
});

describe("POST /api/auth/login", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (AppDataSource.getRepository as jest.Mock).mockReturnValue(mockUserRepository);
  });

  it("should login user with valid credentials", async () => {
    const loginData = {
      email: "test@example.com",
      password: "Test1234",
    };

    const mockUser = {
      id: "user-id",
      email: loginData.email.toLowerCase(),
      name: "Test User",
      password: "hashedPassword",
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    mockUserRepository.findOne.mockResolvedValue(mockUser);
    jest.spyOn(bcrypt, "compare").mockResolvedValue(true as never);

    const response = await request(app)
      .post("/api/auth/login")
      .send(loginData)
      .expect(200);

    expect(response.body).toMatchObject({
      requiresTwoFactor: true,
      userId: mockUser.id,
      email: mockUser.email,
      message: "Código de verificación enviado a tu email",
    });
    expect(response.body).not.toHaveProperty("token");
  });

  it("should return 401 for invalid credentials", async () => {
    const loginData = {
      email: "test@example.com",
      password: "WrongPassword",
    };

    const mockUser = {
      id: "user-id",
      email: loginData.email.toLowerCase(),
      name: "Test User",
      password: "hashedPassword",
    };

    mockUserRepository.findOne.mockResolvedValue(mockUser);
    (bcrypt.compare as jest.Mock) = jest.fn().mockResolvedValue(false);

    const response = await request(app)
      .post("/api/auth/login")
      .send(loginData)
      .expect(401);

    expect(response.body).toHaveProperty("message");
  });
});

