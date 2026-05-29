import { randomUUID } from "crypto";
import { AppDataSource } from "../config/database";
import { User } from "../models/User";
import { PasswordResetToken } from "../models/PasswordResetToken";
import {
  sendPasswordResetEmail,
  sendPasswordChangeConfirmationEmail,
} from "./emailService";
import { Errors } from "../utils/errors";
import bcrypt from "bcrypt";
import { SECURITY, TOKEN_EXPIRATION } from "../config/constants";
import { getEnvWithDefault } from "../utils/env";

/**
 * Requests password reset - generates token and sends email
 */
export const requestPasswordReset = async (email: string): Promise<void> => {
  const userRepository = AppDataSource.getRepository(User);
  const tokenRepository = AppDataSource.getRepository(PasswordResetToken);

  const user = await userRepository.findOne({
    where: { email: email.toLowerCase() },
  });

  if (!user) {
    return;
  }

  const token = randomUUID();
  const expiresAt = new Date();
  expiresAt.setMinutes(
    expiresAt.getMinutes() + TOKEN_EXPIRATION.PASSWORD_RESET
  );

  const resetToken = tokenRepository.create({
    token,
    userId: user.id,
    expiresAt,
    isUsed: false,
  });

  await tokenRepository.save(resetToken);

  const frontendUrl = getEnvWithDefault(
    "FRONTEND_URL",
    "http://localhost:5173"
  );
  const resetLink = `${frontendUrl}/reset-password?token=${token}`;

  try {
    await sendPasswordResetEmail(user.email, resetLink);
  } catch (error) {
    await tokenRepository.remove(resetToken);
    throw error;
  }
};

/**
 * Verifies if a reset token is valid
 */
export const verifyResetToken = async (
  token: string
): Promise<{
  isValid: boolean;
  userId?: string;
  email?: string;
  message?: string;
}> => {
  const tokenRepository = AppDataSource.getRepository(PasswordResetToken);

  const resetToken = await tokenRepository.findOne({
    where: { token },
    relations: ["user"],
  });

  if (!resetToken) {
    return {
      isValid: false,
      message:
        "Este enlace de recuperación ya no es válido. Por favor, solicita uno nuevo.",
    };
  }

  if (resetToken.isUsed) {
    return {
      isValid: false,
      message:
        "Este enlace ya ha sido utilizado. Por favor, solicita un nuevo enlace de recuperación.",
    };
  }

  if (resetToken.expiresAt < new Date()) {
    return {
      isValid: false,
      message:
        "Este enlace de recuperación ha expirado. Por favor, solicita uno nuevo.",
    };
  }

  return {
    isValid: true,
    userId: resetToken.userId,
    email: resetToken.user.email,
  };
};

/**
 * Resets password using a valid token
 */
export const resetPassword = async (
  token: string,
  newPassword: string
): Promise<void> => {
  const tokenRepository = AppDataSource.getRepository(PasswordResetToken);
  const userRepository = AppDataSource.getRepository(User);

  const resetToken = await tokenRepository.findOne({
    where: { token },
    relations: ["user"],
  });

  if (!resetToken) {
    throw Errors.BAD_REQUEST(
      "Este enlace de recuperación ya no es válido. Por favor, solicita uno nuevo."
    );
  }

  if (resetToken.isUsed) {
    throw Errors.BAD_REQUEST(
      "Este enlace ya ha sido utilizado. Por favor, solicita un nuevo enlace de recuperación."
    );
  }

  if (resetToken.expiresAt < new Date()) {
    throw Errors.BAD_REQUEST(
      "Este enlace de recuperación ha expirado. Por favor, solicita uno nuevo."
    );
  }

  const user = await userRepository.findOne({
    where: { id: resetToken.userId },
  });

  if (!user) {
    throw Errors.NOT_FOUND("Usuario");
  }

  const isSamePassword = await bcrypt.compare(newPassword, user.password);
  if (isSamePassword) {
    throw Errors.BAD_REQUEST(
      "Tu nueva contraseña no puede ser la misma que tu contraseña actual. Por favor, elige una contraseña diferente."
    );
  }

  const hashedPassword = await bcrypt.hash(
    newPassword,
    SECURITY.BCRYPT_SALT_ROUNDS
  );

  user.password = hashedPassword;
  await userRepository.save(user);

  resetToken.isUsed = true;
  await tokenRepository.save(resetToken);

  try {
    await sendPasswordChangeConfirmationEmail(user.email, user.name);
  } catch (error) {
    // No lanzar error
  }
};
