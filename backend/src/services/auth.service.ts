import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import type { SignOptions } from "jsonwebtoken";
import { env } from "../config/env";
import { User, publicUser } from "../models";
import type { LoginInput, RegisterInput } from "../schemas/auth.schema";
import { HttpError } from "../utils/httpError";

const BCRYPT_ROUNDS = 10;
// Hash falso para gastar el mismo tiempo cuando el email no existe (evita adivinar emails por tiempos).
const DUMMY_HASH = bcrypt.hashSync("no-existe", BCRYPT_ROUNDS);

function signToken(userId: number): string {
  return jwt.sign({}, env.JWT_SECRET, {
    subject: String(userId),
    expiresIn: env.JWT_EXPIRES_IN as SignOptions["expiresIn"],
    algorithm: "HS256",
  });
}

export async function register(input: RegisterInput) {
  const existing = await User.findOne({ where: { email: input.email } });
  if (existing) throw new HttpError(409, "Ya existe una cuenta con ese email");

  const passwordHash = await bcrypt.hash(input.password, BCRYPT_ROUNDS);
  const user = await User.create({ name: input.name, email: input.email, passwordHash });
  return { user: publicUser(user), token: signToken(user.id) };
}

export async function login(input: LoginInput) {
  const user = await User.findOne({ where: { email: input.email } });
  const ok = await bcrypt.compare(input.password, user?.passwordHash ?? DUMMY_HASH);
  // Mismo mensaje si falla el email o la contraseña: no revelamos cuál de los dos fue.
  if (!user || !ok) throw new HttpError(401, "Credenciales inválidas");
  return { user: publicUser(user), token: signToken(user.id) };
}

export async function getMe(userId: number) {
  const user = await User.findByPk(userId);
  if (!user) throw new HttpError(401, "Usuario no encontrado");
  return publicUser(user);
}
