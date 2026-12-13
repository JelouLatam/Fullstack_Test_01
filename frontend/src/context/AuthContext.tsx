import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { authApi, type AuthResponse } from "../api/auth";
import { LOGOUT_EVENT, session } from "../lib/session";
import type { User } from "../types";

interface AuthContextValue {
  user: User | null;
  /** true mientras se valida el token guardado al abrir la app */
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState<boolean>(() => session.get() !== null);

  // Al abrir la app, si hay token guardado, comprobamos que siga siendo válido.
  useEffect(() => {
    if (!session.get()) return;
    let cancelled = false;
    authApi
      .me()
      .then((u) => !cancelled && setUser(u))
      .catch(() => session.clear())
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, []);

  // El interceptor de axios avisa por evento cuando el servidor responde 401.
  useEffect(() => {
    const onLogout = () => setUser(null);
    window.addEventListener(LOGOUT_EVENT, onLogout);
    return () => window.removeEventListener(LOGOUT_EVENT, onLogout);
  }, []);

  const startSession = useCallback((res: AuthResponse) => {
    session.set(res.token);
    setUser(res.user);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      loading,
      login: async (email, password) => startSession(await authApi.login({ email, password })),
      register: async (name, email, password) => startSession(await authApi.register({ name, email, password })),
      logout: () => {
        session.clear();
        setUser(null);
      },
    }),
    [user, loading, startSession],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth debe usarse dentro de <AuthProvider>");
  return ctx;
}
