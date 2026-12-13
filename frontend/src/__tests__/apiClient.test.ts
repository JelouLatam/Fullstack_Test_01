import type { InternalAxiosRequestConfig } from "axios";
import { api } from "../api/client";
import { LOGOUT_EVENT, session } from "../lib/session";

// Ejecuta los interceptores de axios "a mano" para probarlos sin hacer peticiones de red.
type Handlers = { fulfilled: (c: InternalAxiosRequestConfig) => InternalAxiosRequestConfig; rejected?: (e: unknown) => unknown };
const requestHandler = () => (api.interceptors.request as unknown as { handlers: Handlers[] }).handlers[0];
const responseHandler = () => (api.interceptors.response as unknown as { handlers: { rejected: (e: unknown) => Promise<unknown> }[] }).handlers[0];

describe("cliente de API", () => {
  it("agrega el token JWT guardado en cada petición", () => {
    session.set("mi-token");
    const config = requestHandler().fulfilled({ headers: {} } as InternalAxiosRequestConfig);
    expect(config.headers.Authorization).toBe("Bearer mi-token");
  });

  it("no agrega cabecera si no hay sesión", () => {
    const config = requestHandler().fulfilled({ headers: {} } as InternalAxiosRequestConfig);
    expect(config.headers.Authorization).toBeUndefined();
  });

  it("ante un 401 borra la sesión y avisa a la app", async () => {
    session.set("token-vencido");
    const onLogout = vi.fn();
    window.addEventListener(LOGOUT_EVENT, onLogout);

    await expect(responseHandler().rejected({ response: { status: 401 }, config: { url: "/projects" } })).rejects.toBeDefined();

    expect(session.get()).toBeNull();
    expect(onLogout).toHaveBeenCalledTimes(1);
    window.removeEventListener(LOGOUT_EVENT, onLogout);
  });

  it("un 401 del propio login (credenciales malas) NO cierra sesión ni redirige", async () => {
    session.set("otro-token");
    const onLogout = vi.fn();
    window.addEventListener(LOGOUT_EVENT, onLogout);

    await expect(responseHandler().rejected({ response: { status: 401 }, config: { url: "/auth/login" } })).rejects.toBeDefined();

    expect(onLogout).not.toHaveBeenCalled();
    window.removeEventListener(LOGOUT_EVENT, onLogout);
  });
});
