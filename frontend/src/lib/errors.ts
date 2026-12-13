import axios from "axios";

/** Convierte cualquier error en un mensaje legible para el usuario. */
export function getErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    if (!error.response) return "No se pudo conectar con el servidor. Revisa tu conexión.";
    const data = error.response.data as { message?: string; errors?: { message: string }[] } | undefined;
    if (data?.errors?.length) return data.errors.map((e) => e.message).join(". ");
    if (data?.message) return data.message;
    return `Error ${error.response.status}`;
  }
  return error instanceof Error ? error.message : "Ocurrió un error inesperado";
}
