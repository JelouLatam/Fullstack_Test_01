import api from "./api";

export interface RequestPasswordResetData {
  email: string;
}

export interface VerifyResetTokenData {
  token: string;
}

export interface ResetPasswordData {
  token: string;
  password: string;
}

/**
 * Solicita un reset de contraseña
 */
export const requestPasswordReset = async (
  data: RequestPasswordResetData
): Promise<{ message: string }> => {
  const response = await api.post<{ message: string }>(
    "/api/auth/password-reset/request",
    data
  );
  return response.data;
};

/**
 * Verifica si un token de reset es válido
 */
export const verifyResetToken = async (
  token: string
): Promise<{
  isValid: boolean;
  message?: string;
  userId?: string;
  email?: string;
}> => {
  const response = await api.get<{
    isValid: boolean;
    message?: string;
    userId?: string;
    email?: string;
  }>(`/api/auth/password-reset/verify?token=${encodeURIComponent(token)}`);
  return response.data;
};

/**
 * Resetea la contraseña usando un token válido
 */
export const resetPassword = async (
  data: ResetPasswordData
): Promise<{ message: string }> => {
  const response = await api.post<{ message: string }>(
    "/api/auth/password-reset/reset",
    data
  );
  return response.data;
};

