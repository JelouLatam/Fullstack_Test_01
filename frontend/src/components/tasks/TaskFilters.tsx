import { FiFilter, FiX } from "react-icons/fi";
import type { Project } from "../../types";

export interface TaskFiltersType {
  projectId?: string;
  status?: string[];
  priority?: string[];
  assignedToId?: string;
  search?: string;
}

interface TaskFiltersProps {
  projects: Project[];
  filters: TaskFiltersType;
  onFilterChange: (filters: TaskFiltersType) => void;
  onClearFilters: () => void;
}

export const TaskFilters = ({
  projects,
  filters,
  onFilterChange,
  onClearFilters,
}: TaskFiltersProps) => {
  const hasActiveFilters =
    filters.projectId ||
    (filters.status && filters.status.length > 0) ||
    (filters.priority && filters.priority.length > 0) ||
    filters.assignedToId ||
    filters.search;

  const allCollaborators = projects
    .flatMap((p) => p.collaborators || [])
    .filter(
      (c, index, self) => index === self.findIndex((t) => t.userId === c.userId)
    );

  const handleStatusToggle = (status: string) => {
    const currentStatuses = filters.status || [];
    const newStatuses = currentStatuses.includes(status)
      ? currentStatuses.filter((s) => s !== status)
      : [...currentStatuses, status];
    onFilterChange({ ...filters, status: newStatuses });
  };

  const handlePriorityToggle = (priority: string) => {
    const currentPriorities = filters.priority || [];
    const newPriorities = currentPriorities.includes(priority)
      ? currentPriorities.filter((p) => p !== priority)
      : [...currentPriorities, priority];
    onFilterChange({ ...filters, priority: newPriorities });
  };

  return (
    <div className="rounded-xl border border-[#D7D7D6] bg-white p-5">
      <div className="mb-4 flex items-center justify-between">
        <h3 className="flex items-center gap-2 text-sm font-semibold text-gray-900">
          <FiFilter className="h-4 w-4" />
          Filtros
        </h3>
        {hasActiveFilters && (
          <button
            onClick={onClearFilters}
            className="flex items-center gap-1 text-xs font-medium text-[#4FAFC3] transition-colors hover:text-[#3d9fb3]"
          >
            <FiX className="h-3.5 w-3.5" />
            Limpiar
          </button>
        )}
      </div>

      <div className="space-y-4">
        {/* Búsqueda */}
        <div>
          <label className="mb-2 block text-sm font-medium text-gray-700">
            Búsqueda
          </label>
          <input
            type="text"
            value={filters.search || ""}
            onChange={(e) =>
              onFilterChange({ ...filters, search: e.target.value })
            }
            className="input"
            placeholder="Buscar por título..."
          />
        </div>

        {/* Proyecto */}
        <div>
          <label className="mb-2 block text-sm font-medium text-gray-700">
            Proyecto
          </label>
          <select
            value={filters.projectId || ""}
            onChange={(e) =>
              onFilterChange({
                ...filters,
                projectId: e.target.value || undefined,
              })
            }
            className="input"
          >
            <option value="">Todos los proyectos</option>
            {projects.map((project) => (
              <option key={project.id} value={project.id}>
                {project.name}
              </option>
            ))}
          </select>
        </div>

        {/* Estado */}
        <div>
          <label className="mb-2 block text-sm font-medium text-gray-700">
            Estado
          </label>
          <div className="space-y-2">
            {["pendiente", "en_progreso", "completada"].map((status) => (
              <label
                key={status}
                className="flex cursor-pointer items-center gap-2"
              >
                <input
                  type="checkbox"
                  checked={filters.status?.includes(status) || false}
                  onChange={() => handleStatusToggle(status)}
                  className="h-4 w-4 rounded border-[#D7D7D6] text-[#4FAFC3] focus:ring-[#4FAFC3]"
                />
                <span className="text-sm capitalize text-gray-700">
                  {status.replace("_", " ")}
                </span>
              </label>
            ))}
          </div>
        </div>

        {/* Prioridad */}
        <div>
          <label className="mb-2 block text-sm font-medium text-gray-700">
            Prioridad
          </label>
          <div className="space-y-2">
            {["baja", "media", "alta"].map((priority) => (
              <label
                key={priority}
                className="flex cursor-pointer items-center gap-2"
              >
                <input
                  type="checkbox"
                  checked={filters.priority?.includes(priority) || false}
                  onChange={() => handlePriorityToggle(priority)}
                  className="h-4 w-4 rounded border-[#D7D7D6] text-[#4FAFC3] focus:ring-[#4FAFC3]"
                />
                <span className="text-sm capitalize text-gray-700">
                  {priority}
                </span>
              </label>
            ))}
          </div>
        </div>

        {/* Asignado a */}
        <div>
          <label className="mb-2 block text-sm font-medium text-gray-700">
            Asignado a
          </label>
          <select
            value={filters.assignedToId || ""}
            onChange={(e) =>
              onFilterChange({
                ...filters,
                assignedToId: e.target.value || undefined,
              })
            }
            className="input"
          >
            <option value="">Todos</option>
            {allCollaborators.map((collaborator) => (
              <option key={collaborator.userId} value={collaborator.userId}>
                {collaborator.user?.name || "Usuario"}
              </option>
            ))}
          </select>
        </div>
      </div>
    </div>
  );
};
