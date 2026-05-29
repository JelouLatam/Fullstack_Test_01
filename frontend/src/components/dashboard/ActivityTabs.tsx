import { useState } from "react";
import { Link } from "react-router-dom";
import { FiArrowRight, FiCalendar, FiFolder } from "react-icons/fi";
import { format } from "date-fns";
import { es } from "date-fns/locale/es";

interface Project {
  id: string;
  name: string;
  description?: string;
  updatedAt: Date | string;
}

interface Task {
  id: string;
  title: string;
  dueDate: Date | string;
  project: {
    id: string;
    name: string;
  };
}

interface ActivityTabsProps {
  recentProjects?: Project[];
  upcomingTasks?: Task[];
}

export const ActivityTabs = ({ recentProjects = [], upcomingTasks = [] }: ActivityTabsProps) => {
  const [activeTab, setActiveTab] = useState<"projects" | "tasks">("projects");

  return (
    <div className="bg-white rounded-xl border border-[#D7D7D6] hover:border-[#4FAFC3]/30 transition-all duration-200 overflow-hidden">
      {/* Tabs Header */}
      <div className="border-b border-[#D7D7D6]">
        <div className="flex">
          <button
            onClick={() => setActiveTab("projects")}
            className={`flex-1 px-4 py-3 text-sm font-semibold transition-colors ${
              activeTab === "projects"
                ? "text-[#4F7C82] border-b-2 border-[#4F7C82] bg-[#4F7C82]/5"
                : "text-gray-500 hover:text-gray-700 hover:bg-gray-50"
            }`}
          >
            Proyectos Recientes
          </button>
          <button
            onClick={() => setActiveTab("tasks")}
            className={`flex-1 px-4 py-3 text-sm font-semibold transition-colors ${
              activeTab === "tasks"
                ? "text-[#4F7C82] border-b-2 border-[#4F7C82] bg-[#4F7C82]/5"
                : "text-gray-500 hover:text-gray-700 hover:bg-gray-50"
            }`}
          >
            Próximas a Vencer
          </button>
        </div>
      </div>

      {/* Tab Content */}
      <div className="p-5">
        {activeTab === "projects" ? (
          <>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-medium text-gray-700">Proyectos Recientes</h3>
              <Link
                to="/projects"
                className="text-xs text-[#4F7C82] hover:text-[#3d9fb3] font-medium flex items-center gap-1 transition-colors"
              >
                Ver todos
                <FiArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
            {recentProjects.length > 0 ? (
              <div className="space-y-2">
                {recentProjects.map((project) => (
                  <Link
                    key={project.id}
                    to={`/projects/${project.id}`}
                    className="block p-3 rounded-lg hover:bg-gray-50 transition-colors border border-transparent hover:border-[#D7D7D6]"
                  >
                    <div className="flex items-start gap-3">
                      <div className="p-2 rounded-lg bg-[#4F7C82]/10 text-[#4F7C82] flex-shrink-0">
                        <FiFolder className="w-4 h-4" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="text-sm font-medium text-gray-900 truncate">
                          {project.name}
                        </h4>
                        {project.description && (
                          <p className="text-xs text-gray-500 mt-0.5 line-clamp-1">
                            {project.description}
                          </p>
                        )}
                        <p className="text-xs text-gray-400 mt-1">
                          Actualizado: {format(new Date(project.updatedAt), "dd MMM yyyy 'a las' HH:mm", { locale: es })}
                        </p>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <p className="text-sm text-gray-500 mb-2">No tienes proyectos aún</p>
                <Link
                  to="/projects"
                  className="text-sm text-[#4F7C82] hover:text-[#3d9fb3] font-medium"
                >
                  Crear proyecto
                </Link>
              </div>
            )}
          </>
        ) : (
          <>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-medium text-gray-700">Próximas a Vencer</h3>
              <Link
                to="/tasks"
                className="text-xs text-[#4F7C82] hover:text-[#3d9fb3] font-medium flex items-center gap-1 transition-colors"
              >
                Ver todas
                <FiArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
            {upcomingTasks.length > 0 ? (
              <div className="space-y-2">
                {upcomingTasks.map((task) => {
                  const isToday =
                    format(new Date(task.dueDate), "yyyy-MM-dd") ===
                    format(new Date(), "yyyy-MM-dd");
                  const isOverdue = new Date(task.dueDate) < new Date();

                  return (
                    <Link
                      key={task.id}
                      to="/tasks"
                      className={`block p-3 rounded-lg transition-colors border ${
                        isOverdue
                          ? "bg-red-50 border-red-200 hover:bg-red-100"
                          : isToday
                          ? "bg-yellow-50 border-yellow-200 hover:bg-yellow-100"
                          : "border-[#D7D7D6] hover:bg-gray-50"
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <div
                          className={`p-2 rounded-lg flex-shrink-0 ${
                            isOverdue
                              ? "bg-red-100 text-red-600"
                              : isToday
                              ? "bg-yellow-100 text-yellow-600"
                              : "bg-[#4F7C82]/10 text-[#4F7C82]"
                          }`}
                        >
                          <FiCalendar className="w-4 h-4" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <h4 className="text-sm font-medium text-gray-900 truncate">
                            {task.title}
                          </h4>
                          <p className="text-xs text-gray-500 mt-0.5">{task.project.name}</p>
                          <p
                            className={`text-xs font-medium mt-1 ${
                              isOverdue
                                ? "text-red-600"
                                : isToday
                                ? "text-yellow-600"
                                : "text-gray-500"
                            }`}
                          >
                            {isToday
                              ? "Vence hoy"
                              : isOverdue
                              ? `Vencida el ${format(new Date(task.dueDate), "dd MMM", { locale: es })}`
                              : `Vence el ${format(new Date(task.dueDate), "dd MMM", { locale: es })}`}
                          </p>
                        </div>
                      </div>
                    </Link>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-8">
                <p className="text-sm text-gray-500">No hay tareas próximas a vencer</p>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

