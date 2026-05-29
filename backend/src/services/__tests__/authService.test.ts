import { AppDataSource } from "../../config/database";
import { registerUser, loginUser } from "../authService";
import * as jwtUtils from "../../utils/jwt";
import * as twoFactorService from "../twoFactorService";
import bcrypt from "bcrypt";

// Mock dependencies
jest.mock("../../config/database");
jest.mock("../../utils/jwt");
jest.mock("bcrypt");
jest.mock("../twoFactorService");

const mockUserRepository = {
  findOne: jest.fn(),
  create: jest.fn(),
  save: jest.fn(),
};

(AppDataSource.getRepository as jest.Mock) = jest.fn(() => mockUserRepository);

describe("AuthService", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("registerUser", () => {
    it("should register a new user successfully", async () => {
      const registerData = {
        email: "test@example.com",
        password: "Test1234",
        name: "Test User",
      };

      mockUserRepository.findOne.mockResolvedValue(null);
      mockUserRepository.create.mockReturnValue({
        email: registerData.email.toLowerCase(),
        name: registerData.name,
        password: "hashedPassword",
      });
      mockUserRepository.save.mockResolvedValue({
        id: "user-id",
        email: registerData.email.toLowerCase(),
        name: registerData.name,
        password: "hashedPassword",
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      (bcrypt.hash as jest.Mock).mockResolvedValue("hashedPassword");
      (jwtUtils.generateToken as jest.Mock).mockReturnValue("jwt-token");

      const result = await registerUser(registerData);

      expect(result).toHaveProperty("token", "jwt-token");
      expect(result).toHaveProperty("user");
      expect(result.user.email).toBe(registerData.email.toLowerCase());
      expect(mockUserRepository.findOne).toHaveBeenCalledWith({
        where: { email: registerData.email.toLowerCase() },
      });
      expect(bcrypt.hash).toHaveBeenCalled();
      expect(mockUserRepository.save).toHaveBeenCalled();
    });

    it("should throw error if email already exists", async () => {
      const registerData = {
        email: "existing@example.com",
        password: "Test1234",
        name: "Test User",
      };

      mockUserRepository.findOne.mockResolvedValue({
        id: "existing-user-id",
        email: registerData.email,
      });

      await expect(registerUser(registerData)).rejects.toThrow(
        "El email ya está registrado"
      );
      expect(mockUserRepository.save).not.toHaveBeenCalled();
    });

    it("should hash password before saving", async () => {
      const registerData = {
        email: "test@example.com",
        password: "Test1234",
        name: "Test User",
      };

      mockUserRepository.findOne.mockResolvedValue(null);
      mockUserRepository.create.mockReturnValue({
        email: registerData.email.toLowerCase(),
        name: registerData.name,
        password: "hashedPassword",
      });
      mockUserRepository.save.mockResolvedValue({
        id: "user-id",
        email: registerData.email.toLowerCase(),
        name: registerData.name,
        password: "hashedPassword",
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      (bcrypt.hash as jest.Mock).mockResolvedValue("hashedPassword");
      (jwtUtils.generateToken as jest.Mock).mockReturnValue("jwt-token");

      await registerUser(registerData);

      expect(bcrypt.hash).toHaveBeenCalledWith(
        registerData.password,
        10
      );
    });
  });

  describe("loginUser", () => {
    it("should require 2FA and return verification response", async () => {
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
      (bcrypt.compare as jest.Mock).mockResolvedValue(true);
      (twoFactorService.generateAndSendVerificationCode as jest.Mock).mockResolvedValue(undefined);

      const result = await loginUser(loginData);

      expect(result).toHaveProperty("requiresTwoFactor", true);
      expect(result).toHaveProperty("userId", mockUser.id);
      expect(result).toHaveProperty("email", loginData.email.toLowerCase());
      expect(result).toHaveProperty("message");
      expect(bcrypt.compare).toHaveBeenCalledWith(
        loginData.password,
        mockUser.password
      );
      expect(twoFactorService.generateAndSendVerificationCode).toHaveBeenCalledWith(mockUser.id);
    });

    it("should throw error with invalid email", async () => {
      const loginData = {
        email: "nonexistent@example.com",
        password: "Test1234",
      };

      mockUserRepository.findOne.mockResolvedValue(null);

      await expect(loginUser(loginData)).rejects.toThrow(
        "No autorizado"
      );
    });

    it("should throw error with invalid password", async () => {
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
      (bcrypt.compare as jest.Mock).mockResolvedValue(false);

      await expect(loginUser(loginData)).rejects.toThrow(
        "No autorizado"
      );
    });
  });
});

