const KEY = "pm_token";

// localStorage puede lanzar excepciones (modo privado, almacenamiento bloqueado): lo protegemos.
export const session = {
  get(): string | null {
    try {
      return localStorage.getItem(KEY);
    } catch {
      return null;
    }
  },
  set(token: string) {
    try {
      localStorage.setItem(KEY, token);
    } catch {
      /* sin almacenamiento: la sesión durará solo hasta recargar */
    }
  },
  clear() {
    try {
      localStorage.removeItem(KEY);
    } catch {
      /* nada que limpiar */
    }
  },
};

export const LOGOUT_EVENT = "auth:logout";
