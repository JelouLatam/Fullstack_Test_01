import { AxiosError } from "axios";
import { getErrorMessage } from "../lib/errors";

function axiosError(status: number | null, data?: unknown) {
  const err = new AxiosError("fallo");
  if (status !== null) {
    err.response = { status, data, statusText: "", headers: {}, config: {} as never };
  }
  return err;
}

describe("getErrorMessage", () => {
  it("usa el mensaje que envía el backend", () => {
    expect(getErrorMessage(axiosError(401, { message: "Credenciales inválidas" }))).toBe("Credenciales inválidas");
  });

  it("une los errores de validación campo por campo", () => {
    const err = axiosError(400, { message: "Datos inválidos", errors: [{ message: "Email inválido" }, { message: "Contraseña débil" }] });
    expect(getErrorMessage(err)).toBe("Email inválido. Contraseña débil");
  });

  it("explica cuando no hay conexión con el servidor", () => {
    expect(getErrorMessage(axiosError(null))).toMatch(/No se pudo conectar/);
  });

  it("maneja errores que no son de axios", () => {
    expect(getErrorMessage(new Error("boom"))).toBe("boom");
    expect(getErrorMessage("texto raro")).toBe("Ocurrió un error inesperado");
  });
});
