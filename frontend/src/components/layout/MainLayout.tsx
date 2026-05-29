import { useState, type ReactNode } from "react";
import { Sidebar } from "./Sidebar";
import { Breadcrumbs } from "./Breadcrumbs";
import { Tooltip } from "@components/ui/Tooltip";
import { FiMenu, FiBell, FiSearch, FiZap } from "react-icons/fi";
import { useSidebar } from "./useSidebar";
import { useAuthStore } from "@store/authStore";
import { COLORS } from "@constants";

interface MainLayoutProps {
  children: ReactNode;
}

const AI_MAX_USAGE_PER_DAY = 100;

export const MainLayout = ({ children }: MainLayoutProps) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { isExpanded } = useSidebar();
  const { user } = useAuthStore();

  const aiUsageCount = user?.aiUsageCount || 0;
  const usagePercentage = Math.min((aiUsageCount / AI_MAX_USAGE_PER_DAY) * 100, 100);
  const remainingUsage = Math.max(AI_MAX_USAGE_PER_DAY - aiUsageCount, 0);

  return (
    <div
      className="min-h-screen flex"
      style={{ backgroundColor: COLORS.UI.BACKGROUND_LIGHT }}
    >
      {/* Sidebar */}
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      {/* Contenido principal */}
      <div
        className={`flex-1 flex flex-col min-w-0 transition-all duration-300 ${
          isExpanded ? "lg:ml-64" : "lg:ml-16"
        }`}
      >
        {/* Header */}
        <header className="sticky top-0 z-30 bg-white border-b border-secondary-400 shadow-sm">
          <div className="flex items-center justify-between h-16 px-6">
            {/* Lado izquierdo: Menú móvil y Breadcrumbs */}
            <div className="flex items-center gap-4 flex-1 min-w-0">
              <button
                onClick={() => setSidebarOpen(true)}
                className="lg:hidden p-2 text-gray-600 hover:text-primary-400 hover:bg-secondary-400/30 rounded transition-colors"
                aria-label="Abrir menú"
              >
                <FiMenu className="w-5 h-5" />
              </button>
              <div className="hidden md:block">
                <Breadcrumbs />
              </div>
            </div>

            {/* Lado derecho: Uso de IA, Búsqueda y notificaciones */}
            <div className="flex items-center gap-3">
              {/* Contador de uso de IA */}
              {user && (
                <Tooltip
                  content={
                    <div className="space-y-1.5">
                      <div className="font-semibold text-xs mb-1.5">Uso de IA</div>
                      <div className="text-xs space-y-1">
                        <div className="flex items-center justify-between gap-4">
                          <span className="text-white/80">Usado hoy:</span>
                          <span className="font-semibold">{aiUsageCount} / {AI_MAX_USAGE_PER_DAY}</span>
                        </div>
                        <div className="flex items-center justify-between gap-4">
                          <span className="text-white/80">Disponible:</span>
                          <span className="font-semibold">{remainingUsage}</span>
                        </div>
                        <div className="pt-1.5 border-t border-white/20">
                          <div className="w-full bg-white/20 rounded-full h-1.5">
                            <div
                              className={`h-1.5 rounded-full transition-all ${
                                usagePercentage >= 90
                                  ? "bg-red-400"
                                  : usagePercentage >= 70
                                  ? "bg-yellow-400"
                                  : "bg-green-400"
                              }`}
                              style={{ width: `${usagePercentage}%` }}
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  }
                  position="bottom"
                  interactive={true}
                >
                  <div className="flex items-center gap-2 px-3 py-1.5 bg-gray-50 hover:bg-gray-100 rounded-lg transition-colors border border-gray-200">
                    <FiZap className={`w-4 h-4 ${
                      usagePercentage >= 90
                        ? "text-red-600"
                        : usagePercentage >= 70
                        ? "text-yellow-600"
                        : "text-primary-600"
                    }`} />
                    <span className="text-sm font-medium text-gray-700">
                      {aiUsageCount}/{AI_MAX_USAGE_PER_DAY}
                    </span>
                  </div>
                </Tooltip>
              )}

              {/* TODO: Implementar funcionalidad de búsqueda rápida */}
              <button
                className="p-2 text-gray-600 hover:text-primary-400 hover:bg-secondary-400/30 rounded-lg transition-colors"
                aria-label="Buscar"
              >
                <FiSearch className="w-5 h-5" />
              </button>

              {/* TODO: Implementar sistema de notificaciones */}
              <button
                className="relative p-2 text-gray-600 hover:text-primary-400 hover:bg-secondary-400/30 rounded-lg transition-colors"
                aria-label="Notificaciones"
              >
                <FiBell className="w-5 h-5" />
                <span className="absolute top-1 right-1 w-2 h-2 bg-primary-500 rounded-full"></span>
              </button>
            </div>
          </div>
        </header>

        {/* Contenido de la página */}
        <main
          className="flex-1 overflow-x-hidden"
          style={{ backgroundColor: COLORS.UI.BACKGROUND_LIGHT }}
        >
          {children}
        </main>
      </div>
    </div>
  );
};

