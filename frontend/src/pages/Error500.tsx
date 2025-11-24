import { useLocation, useNavigate } from "react-router-dom";
import { FiHome, FiRefreshCw, FiAlertCircle } from "react-icons/fi";
import { COLORS, ROUTES } from "@constants";

export default function Error500Page() {
  const location = useLocation();
  const navigate = useNavigate();

  const locationState = location.state as {
    error?: string | Error;
    stack?: string;
  } | null;
  const errorMessage = locationState?.error
    ? typeof locationState.error === "string"
      ? locationState.error
      : locationState.error.message
    : null;
  const errorStack =
    locationState?.stack ||
    (locationState?.error && typeof locationState.error !== "string"
      ? locationState.error.stack
      : null);

  const handleReload = () => {
    window.location.reload();
  };

  const handleGoHome = () => {
    navigate(ROUTES.DASHBOARD);
  };

  return (
    <div
      className="flex min-h-screen items-center justify-center px-4"
      style={{ backgroundColor: COLORS.UI.BACKGROUND }}
    >
      <div
        className="w-full max-w-md rounded-xl border bg-white p-8 text-center shadow-soft"
        style={{ borderColor: COLORS.UI.BORDER }}
      >
        <FiAlertCircle className="mx-auto mb-4 h-16 w-16 text-red-600" />
        <h1 className="mb-2 text-2xl font-bold text-gray-900">
          Algo salió mal
        </h1>
        <p className="mb-6 text-gray-600">
          Ha ocurrido un error inesperado en el servidor. Por favor, recarga la
          página o contacta al soporte si el problema persiste.
        </p>
        <div className="flex justify-center gap-3">
          <button onClick={handleReload} className="btn btn-primary">
            <FiRefreshCw className="mr-2 inline-block" /> Recargar página
          </button>
          <button
            onClick={handleGoHome}
            className="btn btn-outline flex items-center justify-center gap-2"
          >
            <FiHome className="h-4 w-4" />
            Ir al inicio
          </button>
        </div>
        {process.env.NODE_ENV === "development" &&
          (errorMessage || errorStack) && (
            <details className="mt-6 text-left">
              <summary className="mb-2 cursor-pointer text-sm text-gray-500">
                Detalles del error (solo en desarrollo)
              </summary>
              <pre className="overflow-auto rounded bg-gray-100 p-3 text-xs">
                {errorMessage && (
                  <p className="mb-1 font-bold">{errorMessage}</p>
                )}
                {errorStack}
              </pre>
            </details>
          )}
      </div>
    </div>
  );
}
