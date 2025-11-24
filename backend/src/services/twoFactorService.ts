import { AppDataSource } from "../config/database";
import { User } from "../models/User";
import { sendVerificationCodeEmail } from "./emailService";
import { Errors } from "../utils/errors";
import { TOKEN_EXPIRATION } from "../config/constants";

/**
 * Generates a 6-digit verification code
 */
export const generateVerificationCode = (): string => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

/**
 * Generates and sends verification code via email
 */
export const generateAndSendVerificationCode = async (
  userId: string
): Promise<string> => {
  const userRepository = AppDataSource.getRepository(User);

  const user = await userRepository.findOne({
    where: { id: userId },
  });

  if (!user) {
    throw Errors.NOT_FOUND("Usuario");
  }

  const code = generateVerificationCode();
  const expiresAt = new Date();
  expiresAt.setMinutes(
    expiresAt.getMinutes() + TOKEN_EXPIRATION.TWO_FACTOR_CODE
  );

  user.verificationCode = code;
  user.verificationCodeExpiresAt = expiresAt;
  await userRepository.save(user);

  try {
    await sendVerificationCodeEmail(user.email, code);
  } catch (error) {
    user.verificationCode = undefined;
    user.verificationCodeExpiresAt = undefined;
    await userRepository.save(user);
    throw error;
  }

  return code;
};

/**
 * Verifies the 2FA code
 */
export const verifyCode = async (
  userId: string,
  code: string
): Promise<boolean> => {
  const userRepository = AppDataSource.getRepository(User);

  const user = await userRepository.findOne({
    where: { id: userId },
  });

  if (!user) {
    throw Errors.NOT_FOUND("Usuario");
  }

  if (!user.verificationCode) {
    return false;
  }

  if (
    !user.verificationCodeExpiresAt ||
    user.verificationCodeExpiresAt < new Date()
  ) {
    user.verificationCode = undefined;
    user.verificationCodeExpiresAt = undefined;
    await userRepository.save(user);
    return false;
  }

  if (user.verificationCode !== code) {
    return false;
  }

  user.verificationCode = undefined;
  user.verificationCodeExpiresAt = undefined;
  await userRepository.save(user);

  return true;
};

// TODO: clearVerificationCode
