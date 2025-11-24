import api from "./api";
import type { AuthResponse } from "../types";

export interface VerifyCodeData {
  userId: string;
  code: string;
}

export interface ResendCodeData {
  userId: string;
}

export interface LoginWith2FAResponse {
  requiresTwoFactor: true;
  userId: string;
  email: string;
  message: string;
}

/**
 * Verifica el código 2FA y completa el login
 */
export const verifyTwoFactorCode = async (
  data: VerifyCodeData
): Promise<AuthResponse> => {
  const response = await api.post<AuthResponse>("/api/auth/2fa/verify", data);
  return response.data;
};

/**
 * Reenvía el código de verificación 2FA
 */
export const resendTwoFactorCode = async (
  data: ResendCodeData
): Promise<{ message: string }> => {
  const response = await api.post<{ message: string }>(
    "/api/auth/2fa/resend",
    data
  );
  return response.data;
};

