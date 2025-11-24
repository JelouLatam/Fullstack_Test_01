import type { AxiosError } from "axios";
import { FieldValues, Path, UseFormSetError } from "react-hook-form";
import toast from "react-hot-toast";
import { TOAST_CONFIG } from "@constants";

/**
 * Backend validation error interface
 */
export interface ValidationError {
  field: string;
  message: string;
}

/**
 * Backend error response interface
 */
export interface ErrorResponse {
  message?: string;
  error?: string;
  errors?: ValidationError[];
}

/**
 * Handles backend validation errors and displays them in the form
 */
export function handleValidationErrors<T extends FieldValues>(
  error: unknown,
  setError?: UseFormSetError<T>,
  defaultMessage: string = "Error de validación"
): boolean {
  if (!error || typeof error !== "object" || !("response" in error)) {
    return false;
  }

  const axiosError = error as AxiosError<ErrorResponse>;
  const errorData = axiosError.response?.data;

  if (!errorData) {
    return false;
  }

  if (
    errorData.errors &&
    Array.isArray(errorData.errors) &&
    errorData.errors.length > 0
  ) {
    let hasFieldErrors = false;
    const toastErrors: string[] = [];

    errorData.errors.forEach((validationError) => {
      if (setError && validationError.field) {
        try {
          setError(validationError.field as Path<T>, {
            type: "server",
            message: validationError.message,
          });
          hasFieldErrors = true;
        } catch {
          toastErrors.push(validationError.message);
        }
      } else {
        toastErrors.push(validationError.message);
      }
    });

    if (toastErrors.length > 0) {
      toastErrors.forEach((errorMsg) => {
        toast.error(errorMsg, {
          duration: TOAST_CONFIG.ERROR_DURATION,
        });
      });
    }

    if (!hasFieldErrors) {
      const generalMessage = errorData.message || defaultMessage;
      if (
        generalMessage !== "Error de validación" ||
        toastErrors.length === 0
      ) {
        toast.error(generalMessage, {
          duration: TOAST_CONFIG.ERROR_DURATION,
        });
      }
    } else if (
      errorData.message &&
      errorData.message !== "Error de validación"
    ) {
      toast.error(errorData.message, {
        duration: TOAST_CONFIG.DURATION,
      });
    }

    return true;
  }

  return false;
}

/**
 * Gets a readable error message from an Axios error
 */
export function getErrorMessage(
  error: unknown,
  defaultMessage: string = "Ha ocurrido un error"
): string {
  if (!error || typeof error !== "object" || !("response" in error)) {
    if (error instanceof Error) {
      return error.message;
    }
    return defaultMessage;
  }

  const axiosError = error as AxiosError<ErrorResponse>;
  const errorData = axiosError.response?.data;
  const status = axiosError.response?.status;

  // Status-specific messages
  if (status === 401) {
    return "Credenciales inválidas. Por favor, verifica tu email y contraseña.";
  }

  if (status === 403) {
    return "No tienes permisos para realizar esta acción.";
  }

  if (status === 404) {
    return "Recurso no encontrado.";
  }

  if (status === 429) {
    return (
      errorData?.message ||
      "Demasiados intentos. Por favor, espera unos minutos antes de intentar nuevamente."
    );
  }

  if (status === 500) {
    return "Error del servidor. Por favor, intenta más tarde.";
  }

  if (errorData?.message) {
    return errorData.message;
  }

  if (errorData?.error) {
    return errorData.error;
  }

  if (
    errorData?.errors &&
    Array.isArray(errorData.errors) &&
    errorData.errors.length > 0
  ) {
    return errorData.errors.map((err) => err.message).join(". ");
  }

  return defaultMessage;
}
