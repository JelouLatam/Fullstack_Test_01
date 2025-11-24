import { AppDataSource } from "../config/database";
import { User } from "../models/User";
import bcrypt from "bcrypt";
import { generateToken } from "../utils/jwt";
import { Errors } from "../utils/errors";
import { SECURITY } from "../config/constants";
import { generateAndSendVerificationCode } from "./twoFactorService";

export interface RegisterData {
  email: string;
  password: string;
  name: string;
}

export interface LoginData {
  email: string;
  password: string;
}

export interface AuthResponse {
  token: string;
  user: {
    id: string;
    email: string;
    name: string;
    role: "SUPERADMIN" | "ADMIN" | "USER";
    createdAt: Date;
    updatedAt: Date;
  };
}

export interface LoginWith2FAResponse {
  requiresTwoFactor: true;
  userId: string;
  email: string;
  message: string;
}

/**
 * Registra un nuevo usuario
 */
export const registerUser = async (
  data: RegisterData
): Promise<AuthResponse> => {
  const userRepository = AppDataSource.getRepository(User);

  const existingUser = await userRepository.findOne({
    where: { email: data.email.toLowerCase() },
  });

  if (existingUser) {
    throw Errors.CONFLICT("El email ya está registrado");
  }

  const hashedPassword = await bcrypt.hash(
    data.password,
    SECURITY.BCRYPT_SALT_ROUNDS
  );

  const newUser = userRepository.create({
    email: data.email.toLowerCase().trim(),
    password: hashedPassword,
    name: data.name.trim(),
  });

  const savedUser = await userRepository.save(newUser);

  const token = generateToken({
    userId: savedUser.id,
    email: savedUser.email,
  });

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { password: _password, ...userWithoutPassword } = savedUser;

  return {
    token,
    user: userWithoutPassword,
  };
};

/**
 * Autentica un usuario existente
 * Como 2FA está habilitado por defecto para todos, siempre requiere verificación
 */
export const loginUser = async (
  data: LoginData
): Promise<LoginWith2FAResponse> => {
  const userRepository = AppDataSource.getRepository(User);

  const user = await userRepository.findOne({
    where: { email: data.email.toLowerCase() },
  });

  if (!user) {
    throw Errors.UNAUTHORIZED();
  }

  const isPasswordValid = await bcrypt.compare(data.password, user.password);

  if (!isPasswordValid) {
    throw Errors.UNAUTHORIZED();
  }

  await generateAndSendVerificationCode(user.id);

  return {
    requiresTwoFactor: true,
    userId: user.id,
    email: user.email,
    message: "Código de verificación enviado a tu email",
  };
};

/**
 * Completa el login después de verificar el código 2FA
 */
export const completeLoginWith2FA = async (
  userId: string
): Promise<AuthResponse> => {
  const userRepository = AppDataSource.getRepository(User);

  const user = await userRepository.findOne({
    where: { id: userId },
  });

  if (!user) {
    throw Errors.NOT_FOUND("Usuario");
  }

  const token = generateToken({
    userId: user.id,
    email: user.email,
  });

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { password: _password, ...userWithoutPassword } = user;

  return {
    token,
    user: userWithoutPassword,
  };
};

/**
 * Obtiene el perfil del usuario autenticado
 */
export const getUserProfile = async (userId: string) => {
  const userRepository = AppDataSource.getRepository(User);

  const user = await userRepository.findOne({
    where: { id: userId },
    select: ["id", "email", "name", "createdAt", "updatedAt"],
  });

  if (!user) {
    throw Errors.NOT_FOUND("Usuario");
  }

  return user;
};
