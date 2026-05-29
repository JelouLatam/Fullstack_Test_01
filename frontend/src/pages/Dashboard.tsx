import { useQuery } from "@tanstack/react-query";
import { useAuthStore } from "@store/authStore";
import { getDashboardStats } from "@services/dashboardService";
import { StatCard } from "@components/dashboard/StatCard";
import { StatusChart } from "@components/dashboard/StatusChart";
import { PriorityChart } from "@components/dashboard/PriorityChart";
import { ActivityTabs } from "@components/dashboard/ActivityTabs";
import { QuickLinks } from "@components/dashboard/QuickLinks";
import { StatCardSkeleton, Skeleton } from "@components/Skeleton";
import { API_CONFIG } from "../constants";
import {
  FiFolder,
  FiCheckSquare,
  FiClock,
  FiTrendingUp,
} from "react-icons/fi";

export default function DashboardPage() {
  const { user } = useAuthStore();

  const {
    data: stats,
    isLoading,
    isError,
  } = useQuery({
    queryKey: ["dashboard", "stats", user?.id],
    queryFn: getDashboardStats,
    refetchInterval: API_CONFIG.REFETCH_INTERVAL,
    enabled: !!user?.id,
  });

  if (isLoading) {
    return (
      <div className="w-full">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="mb-8">
            <Skeleton className="h-9 w-64 mb-2" />
            <Skeleton className="h-5 w-96" />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8 items-stretch">
            {Array.from({ length: 4 }).map((_, i) => (
              <StatCardSkeleton key={i} />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="w-full">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="card text-center py-12">
            <p className="text-red-600">Error al cargar estadísticas</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full">
      <div className="max-w-7xl mx-auto px-6 py-6">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900">
            Hola, {user?.name}!
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            Resumen de tus proyectos y tareas
          </p>
        </div>

        {/* Cards de estadísticas principales */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatCard
            title="Total Proyectos"
            value={stats?.totalProjects || 0}
            icon={<FiFolder className="w-6 h-6" />}
            color="blue"
            subtitle="Proyectos activos"
          />
          <StatCard
            title="Total Tareas"
            value={stats?.totalTasks || 0}
            icon={<FiCheckSquare className="w-6 h-6" />}
            color="green"
            subtitle="Todas las tareas"
          />
          <StatCard
            title="En Progreso"
            value={stats?.tasksByStatus?.en_progreso || 0}
            icon={<FiClock className="w-6 h-6" />}
            color="yellow"
            subtitle="Tareas activas"
          />
          <StatCard
            title="Completadas"
            value={stats?.tasksByStatus?.completada || 0}
            icon={<FiTrendingUp className="w-6 h-6" />}
            color="purple"
            subtitle="Tareas finalizadas"
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          {/* Gráfico de estados */}
          <StatusChart
            data={stats?.tasksByStatus || { pendiente: 0, en_progreso: 0, completada: 0 }}
          />

          {/* Gráfico de prioridades */}
          <PriorityChart
            data={stats?.tasksByPriority || { baja: 0, media: 0, alta: 0 }}
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Actividad con tabs */}
          <ActivityTabs
            recentProjects={stats?.recentProjects || []}
            upcomingTasks={stats?.upcomingTasks || []}
          />

          {/* Enlaces rápidos */}
          <QuickLinks />
        </div>
      </div>
    </div>
  );
}

