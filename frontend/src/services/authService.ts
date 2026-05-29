import api from "./api";
import type { AuthResponse, User } from "../types";
import type {
  LoginWith2FAResponse,
} from "./twoFactorService";

export interface RegisterData {
  email: string;
  password: string;
  name: string;
}

export interface LoginData {
  email: string;
  password: string;
}

/**
 * Registra un nuevo usuario
 */
export const register = async (data: RegisterData): Promise<AuthResponse> => {
  const response = await api.post<AuthResponse>("/api/auth/register", data);
  return response.data;
};

/**
 * Inicia sesión
 * Retorna AuthResponse si no requiere 2FA, o LoginWith2FAResponse si requiere 2FA
 */
export const login = async (
  data: LoginData
): Promise<AuthResponse | LoginWith2FAResponse> => {
  const response = await api.post<AuthResponse | LoginWith2FAResponse>(
    "/api/auth/login",
    data
  );
  return response.data;
};

/**
 * Obtiene el perfil del usuario autenticado
 */
export const getMe = async (): Promise<{ user: User }> => {
  const response = await api.get<{ user: User }>("/api/auth/me");
  return response.data;
};

