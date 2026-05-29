import axios from "axios";
import type { AxiosInstance, AxiosError } from "axios";
import toast from "react-hot-toast";
import { ROUTES, STORAGE_KEYS, TOAST_CONFIG } from "@constants";

const API_URL = import.meta.env.VITE_API_URL;
if (!API_URL) {
  throw new Error("Missing required environment variable: VITE_API_URL");
}

// Create axios instance
const api: AxiosInstance = axios.create({
  baseURL: API_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Request interceptor - Add token to headers
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem(STORAGE_KEYS.TOKEN);
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor - Handle errors
api.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    const currentPath = window.location.pathname;
    const isAuthPage =
      currentPath === ROUTES.LOGIN || currentPath === ROUTES.REGISTER;

    if (error.response?.status === 401) {
      if (!isAuthPage) {
        localStorage.removeItem(STORAGE_KEYS.TOKEN);
        window.location.replace(ROUTES.LOGIN);
        toast.error("Sesión expirada. Por favor, inicia sesión nuevamente.");
      }
    } else if (error.response?.status === 403) {
      toast.error("No tienes permisos para realizar esta acción.");
    } else if (error.response?.status === 429) {
      if (!isAuthPage) {
        const message =
          (error.response.data as { message?: string })?.message ||
          "Demasiados intentos. Por favor, espera unos minutos antes de intentar nuevamente.";
        toast.error(message, {
          duration: TOAST_CONFIG.ERROR_DURATION,
        });
      }
    } else if (error.response?.status === 404) {
      // No mostrar toast
    } else if (error.response && error.response.status >= 500) {
      if (
        currentPath !== ROUTES.ERROR_404 &&
        currentPath !== ROUTES.ERROR_500
      ) {
        window.location.replace(ROUTES.ERROR_500);
      }
    } else if (!error.response) {
      toast.error(
        "Error de conexión. Por favor, verifica tu conexión a internet."
      );
    }
    return Promise.reject(error);
  }
);

export default api;
