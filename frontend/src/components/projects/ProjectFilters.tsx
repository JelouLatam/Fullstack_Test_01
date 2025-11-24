import { useState } from "react";
import { FiFilter, FiX, FiChevronDown, FiChevronUp } from "react-icons/fi";
import type {
  ProjectFilters as ProjectFiltersType,
  ProjectSortOptions,
} from "@services/projectService";

interface ProjectFiltersProps {
  filters: ProjectFiltersType;
  sortOptions: ProjectSortOptions;
  onFilterChange: (filters: ProjectFiltersType) => void;
  onSortChange: (sortOptions: ProjectSortOptions) => void;
  onClearFilters: () => void;
}

export const ProjectFilters = ({
  filters,
  sortOptions,
  onFilterChange,
  onSortChange,
  onClearFilters,
}: ProjectFiltersProps) => {
  const [isExpanded, setIsExpanded] = useState(false);

  const hasActiveFilters =
    filters.role ||
    filters.minCollaborators !== undefined ||
    filters.dateFrom ||
    filters.dateTo ||
    sortOptions.field !== "updatedAt" ||
    sortOptions.order !== "DESC";

  const shouldShowExpanded = isExpanded || hasActiveFilters;

  return (
    <div className="mb-6 rounded-xl border border-[#D7D7D6] bg-white">
      <div className="flex items-center justify-between p-4">
        <button
          onClick={() => setIsExpanded(!isExpanded)}
          className="flex items-center gap-2 text-gray-900 transition-colors hover:text-[#4FAFC3]"
        >
          <FiFilter className="h-4 w-4" />
          <h3 className="text-sm font-semibold">Filtros y Ordenamiento</h3>
          {shouldShowExpanded ? (
            <FiChevronUp className="h-4 w-4" />
          ) : (
            <FiChevronDown className="h-4 w-4" />
          )}
        </button>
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

      {shouldShowExpanded && (
        <div className="border-t border-[#D7D7D6] px-4 pb-4 pt-0">
          <div className="grid grid-cols-1 gap-3 pt-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
            {/* Filtro por Rol */}
            <div>
              <label
                htmlFor="role"
                className="mb-2 block text-sm font-medium text-gray-700"
              >
                Rol
              </label>
              <select
                id="role"
                value={filters.role || ""}
                onChange={(e) =>
                  onFilterChange({
                    ...filters,
                    role: e.target.value
                      ? (e.target.value as "owner" | "collaborator")
                      : undefined,
                  })
                }
                className="input"
              >
                <option value="">Todos</option>
                <option value="owner">Soy Propietario</option>
                <option value="collaborator">Soy Colaborador</option>
              </select>
            </div>

            {/* Filtro por Cantidad Mínima de Colaboradores */}
            <div>
              <label
                htmlFor="minCollaborators"
                className="mb-2 block text-sm font-medium text-gray-700"
              >
                Mín. Colaboradores
              </label>
              <input
                id="minCollaborators"
                type="number"
                min="0"
                value={filters.minCollaborators || ""}
                onChange={(e) =>
                  onFilterChange({
                    ...filters,
                    minCollaborators: e.target.value
                      ? parseInt(e.target.value, 10)
                      : undefined,
                  })
                }
                className="input"
                placeholder="0"
              />
            </div>

            {/* Filtro por Fecha Desde */}
            <div>
              <label
                htmlFor="dateFrom"
                className="mb-2 block text-sm font-medium text-gray-700"
              >
                Fecha Desde
              </label>
              <input
                id="dateFrom"
                type="date"
                value={filters.dateFrom || ""}
                onChange={(e) =>
                  onFilterChange({
                    ...filters,
                    dateFrom: e.target.value || undefined,
                  })
                }
                className="input"
              />
            </div>

            {/* Filtro por Fecha Hasta */}
            <div>
              <label
                htmlFor="dateTo"
                className="mb-2 block text-sm font-medium text-gray-700"
              >
                Fecha Hasta
              </label>
              <input
                id="dateTo"
                type="date"
                value={filters.dateTo || ""}
                onChange={(e) =>
                  onFilterChange({
                    ...filters,
                    dateTo: e.target.value || undefined,
                  })
                }
                className="input"
              />
            </div>

            {/* Ordenamiento por Campo */}
            <div>
              <label
                htmlFor="sortField"
                className="mb-2 block text-sm font-medium text-gray-700"
              >
                Ordenar por
              </label>
              <select
                id="sortField"
                value={sortOptions.field || "updatedAt"}
                onChange={(e) =>
                  onSortChange({
                    ...sortOptions,
                    field: e.target.value as ProjectSortOptions["field"],
                  })
                }
                className="input"
              >
                <option value="updatedAt">Fecha de Actualización</option>
                <option value="createdAt">Fecha de Creación</option>
                <option value="name">Nombre</option>
                <option value="collaborators">Cantidad de Colaboradores</option>
              </select>
            </div>

            {/* Ordenamiento por Dirección */}
            <div>
              <label
                htmlFor="sortOrder"
                className="mb-2 block text-sm font-medium text-gray-700"
              >
                Dirección
              </label>
              <select
                id="sortOrder"
                value={sortOptions.order || "DESC"}
                onChange={(e) =>
                  onSortChange({
                    ...sortOptions,
                    order: e.target.value as "ASC" | "DESC",
                  })
                }
                className="input"
              >
                <option value="DESC">Descendente</option>
                <option value="ASC">Ascendente</option>
              </select>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
