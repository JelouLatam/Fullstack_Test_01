import { useState, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuthStore } from "@store/authStore";
import { useSidebar } from "./useSidebar";
import { Tooltip } from "@components/ui/Tooltip";
import { ROUTES, STORAGE_KEYS } from "@constants";
import {
  FiHome,
  FiFolder,
  FiCheckSquare,
  FiLogOut,
  FiChevronRight,
  FiX,
  FiLock,
  FiUser,
  FiHelpCircle,
  FiUsers,
} from "react-icons/fi";
import { isSuperAdmin } from "@utils/permissions";

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

export const Sidebar = ({ isOpen, onClose }: SidebarProps) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuthStore();

  const [isCollapsed, setIsCollapsed] = useState(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.SIDEBAR_COLLAPSED);
    return saved ? JSON.parse(saved) : false;
  });

  const [isHovered, setIsHovered] = useState(false);

  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);

  const { setIsExpanded: setSidebarExpanded } = useSidebar();

  const isExpanded = isHovered || !isCollapsed;

  useEffect(() => {
    setSidebarExpanded(isExpanded);
  }, [isExpanded, setSidebarExpanded]);

  useEffect(() => {
    if (!isExpanded && isUserMenuOpen) {
      setIsUserMenuOpen(false);
    }
  }, [isExpanded, isUserMenuOpen]);

  useEffect(() => {
    localStorage.setItem(
      STORAGE_KEYS.SIDEBAR_COLLAPSED,
      JSON.stringify(isCollapsed)
    );
  }, [isCollapsed]);

  const handleLogout = () => {
    logout();
    navigate(ROUTES.LOGIN);
  };

  const handleToggleCollapse = () => {
    setIsCollapsed(!isCollapsed);
  };

  const isActive = (path: string) => {
    return (
      location.pathname === path || location.pathname.startsWith(path + "/")
    );
  };

  const navItems = [
    {
      name: "Dashboard",
      path: ROUTES.DASHBOARD,
      icon: FiHome,
    },
    {
      name: "Proyectos",
      path: ROUTES.PROJECTS,
      icon: FiFolder,
    },
    {
      name: "Tareas",
      path: ROUTES.TASKS,
      icon: FiCheckSquare,
    },
  ];

  return (
    <>
      {/* Overlay para móvil */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-black bg-opacity-50 lg:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed left-0 top-0 z-50 h-screen bg-primary-900 transition-all duration-300 ease-in-out ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        } lg:translate-x-0 ${
          isExpanded ? "lg:w-64" : "lg:w-16"
        } flex flex-col overflow-hidden`}
        style={{ willChange: "width" }}
        onMouseEnter={() => {
          if (isCollapsed) {
            setIsHovered(true);
          }
        }}
        onMouseLeave={() => {
          if (isCollapsed) {
            setIsHovered(false);
          }
        }}
      >
        {/* Logo */}
        <div
          className={`flex items-center justify-between border-b border-white/10 transition-all duration-300 ${
            isExpanded ? "px-5 py-4" : "px-3 py-4"
          }`}
        >
          {isExpanded ? (
            <Link
              to="/dashboard"
              className="flex items-center gap-2"
              onClick={onClose}
            >
              <div className="flex h-16 w-16 flex-shrink-0 items-center justify-center">
                <img
                  src="/logo_web.png"
                  alt="TaskFlow Logo"
                  className="h-full w-full object-contain"
                />
              </div>
              <div>
                <h1 className="text-base font-semibold leading-tight text-white">
                  TaskFlow
                </h1>
                <p className="text-xs leading-tight text-white/70">
                  Gestión de Proyectos
                </p>
              </div>
            </Link>
          ) : (
            <div className="flex w-full items-center justify-center">
              <Link
                to="/dashboard"
                className="flex items-center justify-center"
                onClick={onClose}
                title="TaskFlow"
              >
                <div className="flex h-16 w-16 items-center justify-center">
                  <img
                    src="/logo_web.png"
                    alt="TaskFlow Logo"
                    className="h-full w-full object-contain"
                  />
                </div>
              </Link>
            </div>
          )}
          {/* Botón fijar/desfijar (desktop) */}
          {isExpanded && (
            <Tooltip
              content={isCollapsed ? "Fijar sidebar" : "Desfijar sidebar"}
              position="bottom"
            >
              <button
                onClick={handleToggleCollapse}
                className={`hidden rounded-lg p-1.5 text-white/70 transition-colors hover:bg-white/10 hover:text-white lg:flex ${
                  !isCollapsed ? "bg-white/10" : ""
                }`}
                aria-label={isCollapsed ? "Fijar sidebar" : "Desfijar sidebar"}
              >
                <FiLock
                  className={`h-4 w-4 ${!isCollapsed ? "opacity-100" : "opacity-60"}`}
                />
              </button>
            </Tooltip>
          )}
          {/* Botón cerrar (móvil) */}
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-white/70 transition-colors hover:bg-white/10 hover:text-white lg:hidden"
            aria-label="Cerrar menú"
          >
            <FiX className="h-5 w-5" />
          </button>
        </div>

        {/* Navegación */}
        <nav
          className={`flex flex-1 flex-col overflow-y-auto transition-all duration-300 ${
            isExpanded ? "space-y-1 px-3 py-4" : "px-0 py-4"
          }`}
        >
          {navItems.map((item, index) => {
            const Icon = item.icon;
            const active = isActive(item.path);

            if (!isExpanded) {
              const linkContent = (
                <div
                  className={`flex w-full items-center justify-center ${index < navItems.length - 1 ? "mb-3" : ""}`}
                >
                  <Link
                    key={item.path}
                    to={item.path}
                    onClick={onClose}
                    className="flex items-center justify-center"
                  >
                    {active ? (
                      <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-light-400">
                        <Icon className="h-5 w-5 text-primary-900" />
                      </div>
                    ) : (
                      <div className="flex h-9 w-9 items-center justify-center">
                        <Icon className="h-5 w-5 text-white/80 transition-colors hover:text-white" />
                      </div>
                    )}
                  </Link>
                </div>
              );

              return (
                <Tooltip key={item.path} content={item.name} position="right">
                  {linkContent}
                </Tooltip>
              );
            }

            return (
              <Link
                key={item.path}
                to={item.path}
                onClick={onClose}
                className={`group flex items-center gap-3 rounded-lg px-3 py-2.5 transition-all duration-200 ${
                  active
                    ? "bg-light-400/20 text-white"
                    : "text-white/80 hover:bg-white/5 hover:text-white"
                }`}
              >
                <Icon
                  className={`h-5 w-5 flex-shrink-0 ${
                    active
                      ? "text-white"
                      : "text-white/80 group-hover:text-white"
                  }`}
                />
                <span
                  className={`whitespace-nowrap text-sm font-medium ${
                    active
                      ? "text-white"
                      : "text-white/80 group-hover:text-white"
                  }`}
                >
                  {item.name}
                </span>
              </Link>
            );
          })}
        </nav>

        {/* Separador */}
        <div
          className={`border-t border-white/10 ${isExpanded ? "mx-3 my-2" : "mx-0 my-3"}`}
        ></div>

        {/* Help*/}
        {isExpanded ? (
          <div className="px-3 py-2">
            <Link
              to="#"
              onClick={(e) => {
                e.preventDefault();
                // TODO: Implementar ayuda
              }}
              className="flex items-center gap-3 rounded-lg px-3 py-2 text-white/80 transition-colors hover:bg-white/5 hover:text-white"
            >
              <FiHelpCircle className="h-5 w-5" />
              <span className="text-sm font-medium">Ayuda</span>
              <FiChevronRight className="ml-auto h-4 w-4 text-white/60" />
            </Link>
          </div>
        ) : (
          <div className="mb-3 flex w-full items-center justify-center">
            <Tooltip content="Ayuda" position="right">
              <Link
                to="#"
                onClick={(e) => {
                  e.preventDefault();
                  // TODO: Implementar ayuda
                }}
                className="flex items-center justify-center"
              >
                <div className="flex h-9 w-9 items-center justify-center">
                  <FiHelpCircle className="h-5 w-5 text-white/80 transition-colors hover:text-white" />
                </div>
              </Link>
            </Tooltip>
          </div>
        )}

        {/* Usuario */}
        {user && (
          <div
            className={`border-t border-white/10 transition-all duration-300 ${
              isExpanded ? "px-3 py-3" : "px-3 py-3"
            }`}
          >
            {isExpanded ? (
              <div className="relative">
                {/* Botón de usuario */}
                <button
                  onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                  className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left transition-colors hover:bg-white/5"
                >
                  <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg bg-light-400/20">
                    <FiUser className="h-5 w-5 text-white" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-white">
                      {user.name}
                    </p>
                    <p className="truncate text-xs text-white/70">
                      {user.email}
                    </p>
                  </div>
                  <FiChevronRight
                    className={`h-4 w-4 flex-shrink-0 text-white/60 transition-transform ${
                      isUserMenuOpen ? "rotate-90" : ""
                    }`}
                  />
                </button>

                {/* Dropdown menu */}
                {isUserMenuOpen && (
                  <>
                    <div
                      className="fixed inset-0 z-40"
                      onClick={() => setIsUserMenuOpen(false)}
                      onMouseEnter={(e) => {
                        e.stopPropagation();
                        if (isCollapsed) {
                          setIsHovered(true);
                        }
                      }}
                    />
                    <div
                      className="absolute bottom-full left-0 right-0 z-50 mb-2 overflow-hidden rounded-lg border border-secondary-400 bg-white shadow-card-hover"
                      onMouseEnter={(e) => {
                        e.stopPropagation();
                        if (isCollapsed) {
                          setIsHovered(true);
                        }
                      }}
                    >
                      <div className="py-1">
                        {isSuperAdmin(user) ? (
                          <Link
                            to={ROUTES.USER_MANAGEMENT}
                            onClick={() => setIsUserMenuOpen(false)}
                            className="flex w-full items-center gap-3 px-4 py-2.5 text-sm text-gray-700 transition-colors hover:bg-gray-50"
                          >
                            <FiUsers className="h-4 w-4 text-gray-500" />
                            <span>Gestión de Usuarios</span>
                          </Link>
                        ) : (
                          <div className="px-4 py-2.5">
                            <div className="mb-1 flex items-center gap-2">
                              <span className="text-xs font-medium text-gray-500">
                                Rol:
                              </span>
                              <span
                                className={`rounded px-2 py-0.5 text-xs font-semibold ${
                                  user.role === "ADMIN"
                                    ? "bg-blue-100 text-blue-800"
                                    : "bg-gray-100 text-gray-800"
                                }`}
                              >
                                {user.role === "ADMIN"
                                  ? "Administrador"
                                  : "Usuario"}
                              </span>
                            </div>
                            <p className="mt-1 text-xs text-gray-400">
                              {user.role === "ADMIN"
                                ? "Puedes gestionar proyectos y tareas"
                                : "Puedes ver y gestionar tus proyectos y tareas"}
                            </p>
                          </div>
                        )}
                      </div>
                      <div className="border-t border-secondary-400">
                        <button
                          type="button"
                          onClick={() => {
                            setIsUserMenuOpen(false);
                            handleLogout();
                          }}
                          className="flex w-full items-center gap-3 px-4 py-2.5 text-sm text-red-600 transition-colors hover:bg-red-50"
                        >
                          <FiLogOut className="h-4 w-4" />
                          <span>Cerrar Sesión</span>
                        </button>
                      </div>
                    </div>
                  </>
                )}
              </div>
            ) : (
              <div className="relative flex flex-col items-center gap-2">
                <Tooltip content={user.name} position="right">
                  <button
                    type="button"
                    onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                    className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg bg-light-400/20 transition-colors hover:bg-light-400/30"
                  >
                    <FiUser className="h-5 w-5 text-white" />
                  </button>
                </Tooltip>
                {/* Dropdown menu */}
                {isUserMenuOpen && (
                  <>
                    <div
                      className="fixed inset-0 z-40"
                      onClick={() => setIsUserMenuOpen(false)}
                      onMouseEnter={(e) => {
                        e.stopPropagation();
                        if (isCollapsed) {
                          setIsHovered(true);
                        }
                      }}
                    />
                    <div
                      className="absolute bottom-full left-0 z-50 mb-2 w-64 overflow-hidden rounded-lg border border-secondary-400 bg-white shadow-card-hover"
                      style={{ left: "50%", transform: "translateX(-50%)" }}
                      onMouseEnter={(e) => {
                        e.stopPropagation();
                        if (isCollapsed) {
                          setIsHovered(true);
                        }
                      }}
                    >
                      <div className="py-1">
                        {isSuperAdmin(user) ? (
                          <Link
                            to={ROUTES.USER_MANAGEMENT}
                            onClick={() => setIsUserMenuOpen(false)}
                            className="flex w-full items-center gap-3 px-4 py-2.5 text-sm text-gray-700 transition-colors hover:bg-gray-50"
                          >
                            <FiUsers className="h-4 w-4 text-gray-500" />
                            <span>Gestión de Usuarios</span>
                          </Link>
                        ) : (
                          <div className="px-4 py-2.5">
                            <div className="mb-1 flex items-center gap-2">
                              <span className="text-xs font-medium text-gray-500">
                                Rol:
                              </span>
                              <span
                                className={`rounded px-2 py-0.5 text-xs font-semibold ${
                                  user.role === "ADMIN"
                                    ? "bg-blue-100 text-blue-800"
                                    : "bg-gray-100 text-gray-800"
                                }`}
                              >
                                {user.role === "ADMIN"
                                  ? "Administrador"
                                  : "Usuario"}
                              </span>
                            </div>
                            <p className="mt-1 text-xs text-gray-400">
                              {user.role === "ADMIN"
                                ? "Puedes gestionar proyectos y tareas"
                                : "Puedes ver y gestionar tus proyectos y tareas"}
                            </p>
                          </div>
                        )}
                      </div>
                      <div className="border-t border-secondary-400">
                        <button
                          type="button"
                          onClick={() => {
                            setIsUserMenuOpen(false);
                            handleLogout();
                          }}
                          className="flex w-full items-center gap-3 px-4 py-2.5 text-sm text-red-600 transition-colors hover:bg-red-50"
                        >
                          <FiLogOut className="h-4 w-4" />
                          <span>Cerrar Sesión</span>
                        </button>
                      </div>
                    </div>
                  </>
                )}
              </div>
            )}
          </div>
        )}
      </aside>
    </>
  );
};
