import jwt from "jsonwebtoken";
import { generateToken } from "../jwt";

// Mock environment variables before importing jwt module
process.env.JWT_SECRET = "test-secret";
process.env.JWT_EXPIRES_IN = "24h";

jest.mock("jsonwebtoken");

describe("JWT Utils", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("generateToken", () => {
    it("should generate a JWT token", () => {
      const payload = {
        userId: "user-id",
        email: "test@example.com",
      };

      (jwt.sign as jest.Mock).mockReturnValue("mock-token");

      const token = generateToken(payload);

      expect(token).toBe("mock-token");
      expect(jwt.sign).toHaveBeenCalledWith(
        payload,
        "test-secret",
        { expiresIn: "24h" }
      );
    });

    it("should use default expiration", () => {
      const payload = {
        userId: "user-id",
        email: "test@example.com",
      };

      (jwt.sign as jest.Mock).mockReturnValue("mock-token");

      generateToken(payload);

      expect(jwt.sign).toHaveBeenCalledWith(
        payload,
        "test-secret",
        { expiresIn: "24h" }
      );
    });
  });
});

