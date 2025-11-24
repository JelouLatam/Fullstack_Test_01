import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useSearchParams } from "react-router-dom";
import { useAuthStore } from "@store/authStore";
import { canManageTask } from "@utils/permissions";
import { TaskCard } from "@components/tasks/TaskCard";
import { TaskListRow } from "@components/tasks/TaskListRow";
import { TaskBoardCard } from "@components/tasks/TaskBoardCard";
import { TaskForm, type TaskFormData } from "@components/tasks/TaskForm";
import { TaskFilters } from "@components/tasks/TaskFilters";
import { TaskDetailModal } from "@components/tasks/TaskDetailModal";
import {
  getTasks,
  createTask,
  updateTask,
  updateTaskStatus,
  deleteTask,
  type CreateTaskData,
  type UpdateTaskData,
} from "@services/taskService";
import { getProjects } from "@services/projectService";
import type { Task } from "../types";
import type { TaskFiltersType } from "@components/tasks/TaskFilters";
import toast from "react-hot-toast";
import {
  FiPlus,
  FiLoader,
  FiChevronDown,
  FiGrid,
  FiList,
  FiLayout,
} from "react-icons/fi";
import { STORAGE_KEYS } from "@constants";

export default function TasksPage() {
  const { user } = useAuthStore();
  const [searchParams, setSearchParams] = useSearchParams();
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | undefined>();
  const [showFilters, setShowFilters] = useState(false);
  const [viewingTask, setViewingTask] = useState<Task | undefined>();
  const [sortField, setSortField] = useState<
    "createdAt" | "updatedAt" | "dueDate" | "priority" | "status"
  >("updatedAt");
  const [sortOrder, setSortOrder] = useState<"ASC" | "DESC">("DESC");
  const queryClient = useQueryClient();

  const getFiltersFromURL = () => {
    return {
      projectId: searchParams.get("projectId") || undefined,
      status: searchParams.get("status")?.split(",").filter(Boolean),
      priority: searchParams.get("priority")?.split(",").filter(Boolean),
      assignedToId: searchParams.get("assignedToId") || undefined,
      search: searchParams.get("search") || undefined,
    };
  };

  const [filters, setFilters] = useState<TaskFiltersType>(getFiltersFromURL());
  const [page, setPage] = useState(
    parseInt(searchParams.get("page") || "1", 10)
  );

  const [viewMode, setViewMode] = useState<"grid" | "list" | "board">(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.TASKS_VIEW);
    return (
      saved === "grid" || saved === "list" || saved === "board" ? saved : "grid"
    ) as "grid" | "list" | "board";
  });

  useEffect(() => {
    const params = new URLSearchParams();
    if (filters.projectId) params.set("projectId", filters.projectId);
    if (filters.status && filters.status.length > 0)
      params.set("status", filters.status.join(","));
    if (filters.priority && filters.priority.length > 0)
      params.set("priority", filters.priority.join(","));
    if (filters.assignedToId) params.set("assignedToId", filters.assignedToId);
    if (filters.search) params.set("search", filters.search);
    if (page > 1) params.set("page", page.toString());
    setSearchParams(params);
  }, [filters, page, setSearchParams]);

  const { data: projectsData } = useQuery({
    queryKey: ["projects"],
    queryFn: () => getProjects({ page: 1, limit: 100 }),
  });

  const projects = projectsData?.data || [];

  const {
    data: tasksData,
    isLoading,
    isError,
  } = useQuery({
    queryKey: ["tasks", user?.id, page, filters, sortField, sortOrder],
    queryFn: () =>
      getTasks({
        page,
        limit: 10,
        ...filters,
        sortField,
        sortOrder,
      }),
    placeholderData: (previousData) => previousData,
    enabled: !!user?.id,
  });

  // Mutación para crear tarea
  const createMutation = useMutation({
    mutationFn: (data: CreateTaskData) => createTask(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
      toast.success("Tarea creada exitosamente");
      setIsFormOpen(false);
    },
    onError: (error: unknown) => {
      const message = (error as { response?: { data?: { message?: string } } })
        ?.response?.data?.message;
      toast.error(message || "Error al crear tarea");
    },
  });

  // Mutación para actualizar tarea
  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateTaskData }) =>
      updateTask(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
      toast.success("Tarea actualizada exitosamente");
      setIsFormOpen(false);
      setEditingTask(undefined);
    },
    onError: (error: unknown) => {
      const message = (error as { response?: { data?: { message?: string } } })
        ?.response?.data?.message;
      toast.error(message || "Error al actualizar tarea");
    },
  });

  // Mutación para cambiar estado
  const statusMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: Task["status"] }) =>
      updateTaskStatus(id, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
      toast.success("Estado actualizado");
    },
    onError: (error: unknown) => {
      const message = (error as { response?: { data?: { message?: string } } })
        ?.response?.data?.message;
      toast.error(message || "Error al actualizar estado");
    },
  });

  // Mutación para eliminar tarea
  const deleteMutation = useMutation({
    mutationFn: (id: string) => deleteTask(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
      toast.success("Tarea eliminada exitosamente");
    },
    onError: (error: unknown) => {
      const message = (error as { response?: { data?: { message?: string } } })
        ?.response?.data?.message;
      toast.error(message || "Error al eliminar tarea");
    },
  });

  const handleCreate = () => {
    setEditingTask(undefined);
    setIsFormOpen(true);
  };

  const handleEdit = (task: Task) => {
    setEditingTask(task);
    setIsFormOpen(true);
  };

  const handleView = (task: Task) => {
    setViewingTask(task);
  };

  const handleDelete = (task: Task) => {
    if (
      window.confirm(
        `¿Estás seguro de que deseas eliminar la tarea "${task.title}"?`
      )
    ) {
      deleteMutation.mutate(task.id);
    }
  };

  const handleStatusChange = (task: Task, newStatus: Task["status"]) => {
    statusMutation.mutate({ id: task.id, status: newStatus });
  };

  const handleSubmit = async (data: TaskFormData) => {
    const cleanedData = {
      ...data,
      assignedToId:
        data.assignedToId === "" || data.assignedToId === null
          ? undefined
          : data.assignedToId,
      dueDate:
        data.dueDate === "" || data.dueDate === null ? undefined : data.dueDate,
    };

    if (editingTask) {
      updateMutation.mutate({
        id: editingTask.id,
        data: cleanedData as UpdateTaskData,
      });
    } else {
      createMutation.mutate(cleanedData as CreateTaskData);
    }
  };

  const handleFilterChange = (newFilters: TaskFiltersType) => {
    setFilters(newFilters);
    setPage(1); // Reset to first page on filter change
  };

  const handleClearFilters = () => {
    setFilters({
      projectId: undefined,
      status: undefined,
      priority: undefined,
      assignedToId: undefined,
      search: undefined,
    });
    setPage(1);
  };

  const canEditTask = (task: Task) => {
    if (!user || !task.project) return false;
    return canManageTask(task, user);
  };

  const handleViewModeChange = (mode: "grid" | "list" | "board") => {
    setViewMode(mode);
    localStorage.setItem(STORAGE_KEYS.TASKS_VIEW, mode);
  };

  const tasksByStatus = tasksData?.data
    ? tasksData.data.reduce(
        (acc: Record<Task["status"], Task[]>, task: Task) => {
          if (!acc[task.status]) {
            acc[task.status] = [];
          }
          acc[task.status].push(task);
          return acc;
        },
        {
          pendiente: [] as Task[],
          en_progreso: [] as Task[],
          completada: [] as Task[],
        } as Record<Task["status"], Task[]>
      )
    : {
        pendiente: [] as Task[],
        en_progreso: [] as Task[],
        completada: [] as Task[],
      };

  return (
    <div className="w-full">
      <div className="mx-auto max-w-7xl px-6 py-6">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Tareas</h1>
            <p className="mt-1 text-sm text-gray-500">
              Gestiona todas tus tareas y su progreso
            </p>
          </div>
          <button
            onClick={handleCreate}
            className="btn btn-primary flex items-center gap-2"
          >
            <FiPlus className="h-4 w-4" />
            Nueva Tarea
          </button>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-4">
          {/* Filtros Sidebar */}
          <div className="lg:col-span-1">
            <div className="lg:sticky lg:top-8">
              <button
                onClick={() => setShowFilters(!showFilters)}
                className="btn btn-secondary mb-4 flex w-full items-center justify-between lg:hidden"
              >
                <span>Filtros</span>
                <FiChevronDown
                  className={`h-4 w-4 transition-transform ${showFilters ? "rotate-180" : ""}`}
                />
              </button>
              <div className={showFilters ? "block" : "hidden lg:block"}>
                <TaskFilters
                  projects={projects}
                  filters={filters}
                  onFilterChange={handleFilterChange}
                  onClearFilters={handleClearFilters}
                />
              </div>
            </div>
          </div>

          {/* Lista de Tareas */}
          <div className="lg:col-span-3">
            {/* Ordenamiento y Vista */}
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <label className="text-sm font-medium text-gray-700">
                  Ordenar por:
                </label>
                <select
                  value={sortField}
                  onChange={(e) =>
                    setSortField(
                      e.target.value as
                        | "createdAt"
                        | "updatedAt"
                        | "dueDate"
                        | "priority"
                        | "status"
                    )
                  }
                  className="input py-1.5 text-sm"
                >
                  <option value="updatedAt">Última actualización</option>
                  <option value="createdAt">Fecha de creación</option>
                  <option value="dueDate">Fecha límite</option>
                  <option value="priority">Prioridad</option>
                  <option value="status">Estado</option>
                </select>
                <select
                  value={sortOrder}
                  onChange={(e) =>
                    setSortOrder(e.target.value as "ASC" | "DESC")
                  }
                  className="input py-1.5 text-sm"
                >
                  <option value="DESC">Descendente</option>
                  <option value="ASC">Ascendente</option>
                </select>
              </div>
              <div className="flex items-center gap-3">
                {tasksData && (
                  <span className="text-sm text-gray-600">
                    {tasksData.total} tarea{tasksData.total !== 1 ? "s" : ""}
                  </span>
                )}
                {/* Toggle de Vista */}
                <div className="flex items-center gap-1 rounded-lg border border-[#D7D7D6] bg-white p-1">
                  <button
                    onClick={() => handleViewModeChange("list")}
                    className={`rounded p-2 transition-colors ${
                      viewMode === "list"
                        ? "bg-[#4FAFC3] text-white"
                        : "text-gray-500 hover:bg-gray-100"
                    }`}
                    aria-label="Vista de lista"
                    title="Vista de lista"
                  >
                    <FiList className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => handleViewModeChange("grid")}
                    className={`rounded p-2 transition-colors ${
                      viewMode === "grid"
                        ? "bg-[#4FAFC3] text-white"
                        : "text-gray-500 hover:bg-gray-100"
                    }`}
                    aria-label="Vista de grid"
                    title="Vista de grid"
                  >
                    <FiGrid className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => handleViewModeChange("board")}
                    className={`rounded p-2 transition-colors ${
                      viewMode === "board"
                        ? "bg-[#4FAFC3] text-white"
                        : "text-gray-500 hover:bg-gray-100"
                    }`}
                    aria-label="Vista de board"
                    title="Vista de board (Kanban)"
                  >
                    <FiLayout className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>

            {/* Lista de tareas */}
            {isLoading ? (
              <div className="flex items-center justify-center py-12">
                <FiLoader className="h-8 w-8 animate-spin text-lw-blue" />
              </div>
            ) : isError ? (
              <div className="rounded-xl border border-[#D7D7D6] bg-white p-12 text-center">
                <p className="text-sm text-red-600">Error al cargar tareas</p>
              </div>
            ) : tasksData?.data.length === 0 ? (
              <div className="rounded-xl border border-[#D7D7D6] bg-white p-12 text-center">
                <p className="mb-4 text-sm text-gray-500">
                  No hay tareas que mostrar
                </p>
                <button onClick={handleCreate} className="btn btn-primary">
                  Crear tu primera tarea
                </button>
              </div>
            ) : (
              <>
                {viewMode === "grid" ? (
                  /* Vista Grid (Cards) */
                  <div className="mb-8 grid grid-cols-1 items-stretch gap-4 md:grid-cols-2">
                    {tasksData?.data.map((task) => (
                      <TaskCard
                        key={task.id}
                        task={task}
                        onEdit={handleEdit}
                        onDelete={handleDelete}
                        onStatusChange={handleStatusChange}
                        onView={handleView}
                        canEdit={canEditTask(task)}
                      />
                    ))}
                  </div>
                ) : viewMode === "list" ? (
                  /* Vista Lista (Tabla) */
                  <div className="mb-8 overflow-hidden rounded-xl border border-[#D7D7D6] bg-white">
                    {/* Headers de la tabla */}
                    <div className="grid grid-cols-12 items-center gap-4 border-b border-[#D7D7D6] bg-gray-50 px-4 py-3">
                      <div className="col-span-4">
                        <span className="text-xs font-semibold uppercase tracking-wide text-gray-700">
                          Nombre
                        </span>
                      </div>
                      <div className="col-span-2">
                        <span className="text-xs font-semibold uppercase tracking-wide text-gray-700">
                          Estado
                        </span>
                      </div>
                      <div className="col-span-2">
                        <span className="text-xs font-semibold uppercase tracking-wide text-gray-700">
                          Asignado
                        </span>
                      </div>
                      <div className="col-span-2">
                        <span className="text-xs font-semibold uppercase tracking-wide text-gray-700">
                          Prioridad
                        </span>
                      </div>
                      <div className="col-span-2">
                        <span className="text-xs font-semibold uppercase tracking-wide text-gray-700">
                          Proyecto / Fecha
                        </span>
                      </div>
                    </div>
                    {/* Filas de tareas */}
                    <div>
                      {tasksData?.data.map((task) => (
                        <TaskListRow
                          key={task.id}
                          task={task}
                          onEdit={handleEdit}
                          onDelete={handleDelete}
                          onStatusChange={handleStatusChange}
                          onView={handleView}
                          canEdit={canEditTask(task)}
                        />
                      ))}
                    </div>
                  </div>
                ) : (
                  /* Vista Board (Kanban) */
                  <div
                    className="mb-8 flex gap-4 overflow-x-auto pb-4"
                    style={{ scrollbarWidth: "thin" }}
                  >
                    {/* Columna: Pendiente */}
                    <div className="w-80 flex-shrink-0">
                      <div className="mb-2 rounded-lg bg-gray-50 p-3">
                        <div className="flex items-center gap-2">
                          <div className="h-3 w-3 rounded-full bg-gray-400"></div>
                          <h3 className="text-sm font-semibold text-gray-700">
                            Pendiente
                          </h3>
                          <span className="ml-auto text-xs text-gray-500">
                            {tasksByStatus.pendiente.length}
                          </span>
                        </div>
                      </div>
                      <div className="min-h-[200px] space-y-2">
                        {tasksByStatus.pendiente.map((task) => (
                          <TaskBoardCard
                            key={task.id}
                            task={task}
                            onEdit={handleEdit}
                            onDelete={handleDelete}
                            onView={handleView}
                            canEdit={canEditTask(task)}
                          />
                        ))}
                        {canEditTask(
                          tasksByStatus.pendiente[0] || tasksData?.data[0]
                        ) && (
                          <button
                            onClick={handleCreate}
                            className="w-full rounded-lg border-2 border-dashed border-gray-300 py-2 text-sm text-gray-500 transition-colors hover:border-[#4FAFC3] hover:text-[#4FAFC3]"
                          >
                            + Agregar tarea
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Columna: En Progreso */}
                    <div className="w-80 flex-shrink-0">
                      <div className="mb-2 rounded-lg bg-yellow-50 p-3">
                        <div className="flex items-center gap-2">
                          <div className="h-3 w-3 rounded-full bg-yellow-500"></div>
                          <h3 className="text-sm font-semibold text-gray-700">
                            En Progreso
                          </h3>
                          <span className="ml-auto text-xs text-gray-500">
                            {tasksByStatus.en_progreso.length}
                          </span>
                        </div>
                      </div>
                      <div className="min-h-[200px] space-y-2">
                        {tasksByStatus.en_progreso.map((task) => (
                          <TaskBoardCard
                            key={task.id}
                            task={task}
                            onEdit={handleEdit}
                            onDelete={handleDelete}
                            onView={handleView}
                            canEdit={canEditTask(task)}
                          />
                        ))}
                        {canEditTask(
                          tasksByStatus.en_progreso[0] || tasksData?.data[0]
                        ) && (
                          <button
                            onClick={handleCreate}
                            className="w-full rounded-lg border-2 border-dashed border-gray-300 py-2 text-sm text-gray-500 transition-colors hover:border-[#4FAFC3] hover:text-[#4FAFC3]"
                          >
                            + Agregar tarea
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Columna: Completada */}
                    <div className="w-80 flex-shrink-0">
                      <div className="mb-2 rounded-lg bg-green-50 p-3">
                        <div className="flex items-center gap-2">
                          <div className="h-3 w-3 rounded-full bg-green-500"></div>
                          <h3 className="text-sm font-semibold text-gray-700">
                            Completada
                          </h3>
                          <span className="ml-auto text-xs text-gray-500">
                            {tasksByStatus.completada.length}
                          </span>
                        </div>
                      </div>
                      <div className="min-h-[200px] space-y-2">
                        {tasksByStatus.completada.map((task) => (
                          <TaskBoardCard
                            key={task.id}
                            task={task}
                            onEdit={handleEdit}
                            onDelete={handleDelete}
                            onView={handleView}
                            canEdit={canEditTask(task)}
                          />
                        ))}
                        {canEditTask(
                          tasksByStatus.completada[0] || tasksData?.data[0]
                        ) && (
                          <button
                            onClick={handleCreate}
                            className="w-full rounded-lg border-2 border-dashed border-gray-300 py-2 text-sm text-gray-500 transition-colors hover:border-[#4FAFC3] hover:text-[#4FAFC3]"
                          >
                            + Agregar tarea
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {/* Paginación */}
                {tasksData &&
                  tasksData.totalPages > 1 &&
                  viewMode !== "board" && (
                    <div className="flex items-center justify-center gap-2">
                      <button
                        onClick={() => setPage((p) => Math.max(1, p - 1))}
                        disabled={page === 1}
                        className="btn btn-outline"
                      >
                        Anterior
                      </button>
                      <span className="text-sm text-gray-600">
                        Página {page} de {tasksData.totalPages}
                      </span>
                      <button
                        onClick={() =>
                          setPage((p) => Math.min(tasksData.totalPages, p + 1))
                        }
                        disabled={page === tasksData.totalPages}
                        className="btn btn-outline"
                      >
                        Siguiente
                      </button>
                    </div>
                  )}
              </>
            )}
          </div>
        </div>

        {/* Modal de formulario */}
        {isFormOpen && (
          <TaskForm
            task={editingTask}
            projects={projects}
            onSubmit={handleSubmit}
            onCancel={() => {
              setIsFormOpen(false);
              setEditingTask(undefined);
            }}
            isLoading={createMutation.isPending || updateMutation.isPending}
          />
        )}

        {/* Modal de detalles de tarea */}
        {viewingTask && (
          <TaskDetailModal
            task={viewingTask}
            onClose={() => setViewingTask(undefined)}
            onEdit={handleEdit}
            onDelete={handleDelete}
            canEdit={canEditTask(viewingTask)}
          />
        )}
      </div>
    </div>
  );
}
