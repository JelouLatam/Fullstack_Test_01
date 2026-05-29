import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuthStore } from "@store/authStore";
import { ProjectCard } from "@components/projects/ProjectCard";
import { ProjectForm } from "@components/projects/ProjectForm";
import { ProjectFilters } from "@components/projects/ProjectFilters";
import { canCreateProject, canManageAnyProject } from "@utils/permissions";
import {
  getProjects,
  createProject,
  updateProject,
  deleteProject,
  type ProjectFilters as ProjectFiltersType,
  type ProjectSortOptions,
  type CreateProjectData,
  type UpdateProjectData,
} from "@services/projectService";
import type { Project } from "../types";
import toast from "react-hot-toast";
import { FiPlus, FiSearch, FiLoader } from "react-icons/fi";

export default function ProjectsPage() {
  const { user } = useAuthStore();
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<Project | undefined>();
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [filters, setFilters] = useState<ProjectFiltersType>({});
  const [sortOptions, setSortOptions] = useState<ProjectSortOptions>({
    field: "updatedAt",
    order: "DESC",
  });
  const queryClient = useQueryClient();

  const {
    data: projectsData,
    isLoading,
    isError,
  } = useQuery({
    queryKey: ["projects", user?.id, page, search, filters, sortOptions],
    queryFn: () =>
      getProjects({
        page,
        limit: 10,
        search: search || undefined,
        ...filters,
        sortField: sortOptions.field,
        sortOrder: sortOptions.order,
      }),
    placeholderData: (previousData) => previousData,
    enabled: !!user?.id,
  });

  const createMutation = useMutation({
    mutationFn: (data: CreateProjectData) => createProject(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["projects"] });
      toast.success("Proyecto creado exitosamente");
      setIsFormOpen(false);
    },
    onError: (error: unknown) => {
      const message = (error as { response?: { data?: { message?: string } } })
        ?.response?.data?.message;
      toast.error(message || "Error al crear proyecto");
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateProjectData }) =>
      updateProject(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["projects"] });
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
      toast.success("Proyecto actualizado exitosamente");
      setIsFormOpen(false);
      setEditingProject(undefined);
    },
    onError: (error: unknown) => {
      const message = (error as { response?: { data?: { message?: string } } })
        ?.response?.data?.message;
      toast.error(message || "Error al actualizar proyecto");
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => deleteProject(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["projects"] });
      toast.success("Proyecto eliminado exitosamente");
    },
    onError: (error: unknown) => {
      const message = (error as { response?: { data?: { message?: string } } })
        ?.response?.data?.message;
      toast.error(message || "Error al eliminar proyecto");
    },
  });

  const handleCreate = () => {
    setEditingProject(undefined);
    setIsFormOpen(true);
  };

  const handleEdit = (project: Project) => {
    setEditingProject(project);
    setIsFormOpen(true);
  };

  const handleDelete = (project: Project) => {
    if (
      window.confirm(
        `¿Estás seguro de que deseas eliminar el proyecto "${project.name}"? Esta acción no se puede deshacer.`
      )
    ) {
      deleteMutation.mutate(project.id);
    }
  };

  const handleSubmit = async (data: CreateProjectData | UpdateProjectData) => {
    if (editingProject) {
      updateMutation.mutate({ id: editingProject.id, data });
    } else {
      createMutation.mutate(data as CreateProjectData);
    }
  };

  const handleSearch = (value: string) => {
    setSearch(value);
    setPage(1); // Reset to first page on search
  };

  const handleFilterChange = (newFilters: ProjectFiltersType) => {
    setFilters(newFilters);
    setPage(1); // Reset to first page on filter change
  };

  const handleSortChange = (newSortOptions: ProjectSortOptions) => {
    setSortOptions(newSortOptions);
    setPage(1); // Reset to first page on sort change
  };

  const handleClearFilters = () => {
    setFilters({});
    setSortOptions({ field: "updatedAt", order: "DESC" });
    setPage(1);
  };

  const isOwner = (project: Project) => {
    if (!user) return false;
    return project.collaborators?.some(
      (c) => c.userId === user.id && c.role === "owner"
    );
  };

  const canEditProject = (project: Project) => {
    if (canManageAnyProject(user)) return true;
    return isOwner(project);
  };

  return (
    <div className="w-full">
      <div className="mx-auto max-w-7xl px-6 py-6">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Proyectos</h1>
            <p className="mt-1 text-sm text-gray-500">
              Gestiona todos tus proyectos y colaboraciones
            </p>
          </div>
          {canCreateProject(user) && (
            <button
              onClick={handleCreate}
              className="btn btn-primary flex items-center gap-2"
            >
              <FiPlus className="h-4 w-4" />
              Nuevo Proyecto
            </button>
          )}
        </div>

        {/* Búsqueda */}
        <div className="mb-6">
          <div className="relative max-w-md">
            <FiSearch className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 transform text-gray-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => handleSearch(e.target.value)}
              className="input pl-10"
              placeholder="Buscar proyectos..."
            />
          </div>
        </div>

        {/* Filtros y Ordenamiento */}
        <ProjectFilters
          filters={filters}
          sortOptions={sortOptions}
          onFilterChange={handleFilterChange}
          onSortChange={handleSortChange}
          onClearFilters={handleClearFilters}
        />

        {/* Lista de proyectos */}
        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <FiLoader className="h-8 w-8 animate-spin text-lw-blue" />
          </div>
        ) : isError ? (
          <div className="rounded-xl border border-[#D7D7D6] bg-white p-12 text-center">
            <p className="text-sm text-red-600">Error al cargar proyectos</p>
          </div>
        ) : projectsData?.data.length === 0 ? (
          <div className="rounded-xl border border-[#D7D7D6] bg-white p-12 text-center">
            <p className="mb-4 text-sm text-gray-500">
              {search || Object.keys(filters).length > 0
                ? "No se encontraron proyectos con los filtros aplicados"
                : "No tienes proyectos aún"}
            </p>
            {!search &&
              Object.keys(filters).length === 0 &&
              canCreateProject(user) && (
                <button onClick={handleCreate} className="btn btn-primary">
                  Crear tu primer proyecto
                </button>
              )}
          </div>
        ) : (
          <>
            <div className="mb-8 grid grid-cols-1 items-stretch gap-6 md:grid-cols-2 lg:grid-cols-3">
              {projectsData?.data.map((project) => (
                <ProjectCard
                  key={project.id}
                  project={project}
                  onEdit={canEditProject(project) ? handleEdit : undefined}
                  onDelete={canEditProject(project) ? handleDelete : undefined}
                  isOwner={isOwner(project)}
                />
              ))}
            </div>

            {/* Paginación */}
            {projectsData && projectsData.totalPages > 1 && (
              <div className="flex items-center justify-center gap-2">
                <button
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page === 1}
                  className="btn btn-outline"
                >
                  Anterior
                </button>
                <span className="text-sm text-gray-600">
                  Página {page} de {projectsData.totalPages}
                </span>
                <button
                  onClick={() =>
                    setPage((p) => Math.min(projectsData.totalPages, p + 1))
                  }
                  disabled={page === projectsData.totalPages}
                  className="btn btn-outline"
                >
                  Siguiente
                </button>
              </div>
            )}
          </>
        )}

        {/* Modal de formulario */}
        {isFormOpen && (
          <ProjectForm
            project={editingProject}
            onSubmit={handleSubmit}
            onCancel={() => {
              setIsFormOpen(false);
              setEditingProject(undefined);
            }}
            isLoading={createMutation.isPending || updateMutation.isPending}
          />
        )}
      </div>
    </div>
  );
}
