// Load environment variables first
import dotenv from "dotenv";
dotenv.config();

import jwt, { SignOptions } from "jsonwebtoken";
import { getEnv, getEnvWithDefault } from "./env";

const JWT_SECRET: string = getEnv("JWT_SECRET");
const JWT_EXPIRES_IN: string = getEnvWithDefault("JWT_EXPIRES_IN", "24h");

export interface JWTPayload {
  userId: string;
  email: string;
}

/**
 * Genera un token JWT
 */
export const generateToken = (payload: JWTPayload): string => {
  // Type assertion needed because jsonwebtoken expects StringValue type
  return jwt.sign(payload, JWT_SECRET, {
    expiresIn: JWT_EXPIRES_IN as string,
  } as SignOptions);
};

