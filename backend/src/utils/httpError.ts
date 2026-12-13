export interface FieldError {
  field: string;
  message: string;
}

/**
 * Error "esperado" con código HTTP. Lo lanzamos desde servicios y controladores
 * (por ejemplo: throw new HttpError(404, "Proyecto no encontrado")) y el
 * middleware errorHandler lo convierte en una respuesta JSON uniforme.
 */
export class HttpError extends Error {
  constructor(
    public readonly status: number,
    message: string,
    public readonly errors?: FieldError[],
  ) {
    super(message);
    this.name = "HttpError";
  }
}
