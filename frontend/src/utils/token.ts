/**
 * JWT token utilities
 */

import { TIMING } from "@constants";

/**
 * JWT payload interface
 */
export interface JWTPayload {
  userId?: string;
  email?: string;
  exp?: number;
  iat?: number;
  [key: string]: unknown;
}

/**
 * Token validation constants
 */
const TOKEN_PARTS_COUNT = 3;
const TOKEN_PAYLOAD_INDEX = 1;
const TOKEN_EXPIRATION_BUFFER_MS = TIMING.TOKEN_EXPIRATION_BUFFER_MS;

/**
 * Valida el formato básico de un token JWT
 * @param token - Token a validar
 * @returns true si el formato es válido
 */
const isValidTokenFormat = (token: string): boolean => {
  if (!token || typeof token !== "string") {
    return false;
  }

  const parts = token.split(".");
  return (
    parts.length === TOKEN_PARTS_COUNT && parts.every((part) => part.length > 0)
  );
};

/**
 *
 * @param token - Token JWT a decodificar
 * @returns Payload decodificado o null si hay error
 */
export const decodeToken = (token: string): JWTPayload | null => {
  if (!isValidTokenFormat(token)) {
    return null;
  }

  try {
    const parts = token.split(".");
    const base64Url = parts[TOKEN_PAYLOAD_INDEX];

    if (!base64Url) {
      return null;
    }

    const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");

    const decodedString = atob(base64);

    const jsonPayload = decodeURIComponent(
      decodedString
        .split("")
        .map((c) => {
          return "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2);
        })
        .join("")
    );

    const payload = JSON.parse(jsonPayload) as JWTPayload;

    if (typeof payload !== "object" || payload === null) {
      return null;
    }

    return payload;
  } catch (error) {
    // Error is silently handled
    return null;
  }
};

/**
 * Verifica si un token JWT está expirado
 *
 * @param token - Token JWT a verificar
 * @returns true si el token está expirado o es inválido
 */
export const isTokenExpired = (token: string | null): boolean => {
  if (!token) {
    return true;
  }

  const decoded = decodeToken(token);
  if (!decoded || typeof decoded.exp !== "number") {
    return true;
  }

  const expirationTime = decoded.exp * 1000;
  const currentTime = Date.now();

  return currentTime >= expirationTime - TOKEN_EXPIRATION_BUFFER_MS;
};

/**
 * Obtiene el tiempo restante hasta la expiración del token en milisegundos
 *
 * @param token - Token JWT a verificar
 * @returns Tiempo restante en milisegundos, o 0 si está expirado o no hay token
 */
export const getTokenTimeRemaining = (token: string | null): number => {
  if (!token) {
    return 0;
  }

  const decoded = decodeToken(token);
  if (!decoded || typeof decoded.exp !== "number") {
    return 0;
  }

  const expirationTime = decoded.exp * 1000;
  const currentTime = Date.now();
  const remaining = expirationTime - currentTime;

  return Math.max(0, remaining);
};
