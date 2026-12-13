import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { Spinner } from "./ui";

/** Deja pasar solo a usuarios con sesión; si no, los manda al login y recuerda a dónde iban. */
export function ProtectedRoute() {
  const { user, loading } = useAuth();
  const location = useLocation();
  if (loading) return <Spinner label="Verificando sesión..." />;
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  return <Outlet />;
}

/** Para login/registro: si ya hay sesión, no tiene sentido mostrarlos. */
export function PublicOnlyRoute() {
  const { user, loading } = useAuth();
  if (loading) return <Spinner label="Verificando sesión..." />;
  if (user) return <Navigate to="/" replace />;
  return <Outlet />;
}
