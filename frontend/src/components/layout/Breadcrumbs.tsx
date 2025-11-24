import { Link, useLocation } from "react-router-dom";
import { FiChevronRight, FiHome } from "react-icons/fi";
import { ROUTES } from "@constants";

const routeLabels: Record<string, string> = {
  dashboard: "Dashboard",
  projects: "Proyectos",
  tasks: "Tareas",
  "user-management": "Gestión de Usuarios",
};

export const Breadcrumbs = () => {
  const location = useLocation();
  const paths = location.pathname.split("/").filter(Boolean);

  if (paths.length === 0) {
    return null;
  }

  return (
    <nav className="flex items-center gap-2 text-sm">
      <Link
        to={ROUTES.DASHBOARD}
        className="flex items-center gap-1 text-gray-600 transition-colors hover:text-primary-400"
      >
        <FiHome className="h-4 w-4" />
      </Link>
      {paths.map((path, index) => {
        const isLast = index === paths.length - 1;
        const routePath = `/${paths.slice(0, index + 1).join("/")}`;
        const label = routeLabels[path] || path;

        const isId =
          /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
            path
          );
        const displayLabel = isId ? "Detalle" : label;

        if (isLast) {
          return (
            <span
              key={path}
              className="flex items-center gap-2 font-medium text-gray-900"
            >
              <FiChevronRight className="h-3 w-3 text-gray-400" />
              {displayLabel}
            </span>
          );
        }

        return (
          <span key={path} className="flex items-center gap-2">
            <FiChevronRight className="h-3 w-3 text-gray-400" />
            <Link
              to={routePath}
              className="text-gray-600 transition-colors hover:text-primary-400"
            >
              {displayLabel}
            </Link>
          </span>
        );
      })}
    </nav>
  );
};
