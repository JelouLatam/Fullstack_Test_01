import axios from "axios";
import { LOGOUT_EVENT, session } from "../lib/session";

/**
 * Instancia única de axios para hablar con el backend.
 * - Interceptor de petición: agrega el token JWT en cada llamada.
 * - Interceptor de respuesta: si el servidor responde 401 (token vencido o inválido)
 *   borra la sesión y avisa a la app para que redirija al login.
 */
export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? "http://localhost:3000/api",
  timeout: 10_000,
});

api.interceptors.request.use((config) => {
  const token = session.get();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const isAuthCall = String(error.config?.url ?? "").startsWith("/auth/login");
    if (error.response?.status === 401 && !isAuthCall && session.get()) {
      session.clear();
      window.dispatchEvent(new Event(LOGOUT_EVENT));
    }
    return Promise.reject(error);
  },
);
