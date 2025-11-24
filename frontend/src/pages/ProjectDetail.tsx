import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuthStore } from "@store/authStore";
import {
  canManageCollaborators,
  canManageTask,
  isAdminOrSuperAdmin,
} from "@utils/permissions";
import {
  getProject,
  addCollaborator,
  removeCollaborator,
} from "@services/projectService";
import {
  getTasks,
  createTask,
  updateTask,
  updateTaskStatus,
  deleteTask,
  duplicateTask,
} from "@services/taskService";
import type { CreateTaskData, UpdateTaskData } from "@services/taskService";
import { TaskSimpleRow } from "@components/tasks/TaskSimpleRow";
import { TaskForm, type TaskFormData } from "@components/tasks/TaskForm";
import { Pagination } from "@components/ui/Pagination";
import type { Task, ProjectWithRelations } from "../types";
import toast from "react-hot-toast";
import {
  FiArrowLeft,
  FiUserPlus,
  FiX,
  FiUsers,
  FiStar,
  FiPlus,
  FiLoader,
} from "react-icons/fi";
import { PAGINATION } from "@constants";

export default function ProjectDetailPage() {
  const { user } = useAuthStore();
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [collaboratorEmail, setCollaboratorEmail] = useState("");
  const [isAddingCollaborator, setIsAddingCollaborator] = useState(false);
  const [isTaskFormOpen, setIsTaskFormOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | undefined>();
  const [tasksPage, setTasksPage] = useState(1);

  const {
    data: projectData,
    isLoading,
    isError,
  } = useQuery({
    queryKey: ["project", user?.id, id],
    queryFn: () => getProject(id!),
    enabled: !!id && !!user?.id,
  });

  const project = projectData?.project;

  const { data: tasksData, isLoading: isLoadingTasks } = useQuery({
    queryKey: ["tasks", "project", user?.id, id, tasksPage],
    queryFn: () =>
      getTasks({
        projectId: id,
        page: tasksPage,
        limit: PAGINATION.DEFAULT_LIMIT,
      }),
    enabled: !!id && !!project && !!user?.id,
  });

  const tasks = tasksData?.data || [];
  const tasksTotal = tasksData?.total || 0;
  const tasksTotalPages = tasksData?.totalPages || 0;

  const createTaskMutation = useMutation({
    mutationFn: (data: CreateTaskData) => createTask(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
      queryClient.invalidateQueries({ queryKey: ["project", user?.id, id] });
      toast.success("Tarea creada exitosamente");
      setIsTaskFormOpen(false);
    },
    onError: (error: unknown) => {
      const message = (error as { response?: { data?: { message?: string } } })
        ?.response?.data?.message;
      toast.error(message || "Error al crear tarea");
    },
  });

  const updateTaskMutation = useMutation({
    mutationFn: ({ id: taskId, data }: { id: string; data: UpdateTaskData }) =>
      updateTask(taskId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
      queryClient.invalidateQueries({ queryKey: ["project", user?.id, id] });
      toast.success("Tarea actualizada exitosamente");
      setIsTaskFormOpen(false);
      setEditingTask(undefined);
    },
    onError: (error: unknown) => {
      const message = (error as { response?: { data?: { message?: string } } })
        ?.response?.data?.message;
      toast.error(message || "Error al actualizar tarea");
    },
  });

  const statusTaskMutation = useMutation({
    mutationFn: ({
      id: taskId,
      status,
    }: {
      id: string;
      status: Task["status"];
    }) => updateTaskStatus(taskId, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
      queryClient.invalidateQueries({ queryKey: ["project", user?.id, id] });
      toast.success("Estado actualizado");
    },
    onError: (error: unknown) => {
      const message = (error as { response?: { data?: { message?: string } } })
        ?.response?.data?.message;
      toast.error(message || "Error al actualizar estado");
    },
  });

  const duplicateTaskMutation = useMutation({
    mutationFn: (taskId: string) => duplicateTask(taskId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
      queryClient.invalidateQueries({ queryKey: ["project", user?.id, id] });
      toast.success("Tarea duplicada exitosamente");
    },
    onError: (error: unknown) => {
      const message = (error as { response?: { data?: { message?: string } } })
        ?.response?.data?.message;
      toast.error(message || "Error al duplicar tarea");
    },
  });

  const deleteTaskMutation = useMutation({
    mutationFn: (taskId: string) => deleteTask(taskId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
      queryClient.invalidateQueries({ queryKey: ["project", user?.id, id] });
      toast.success("Tarea eliminada exitosamente");
    },
    onError: (error: unknown) => {
      const message = (error as { response?: { data?: { message?: string } } })
        ?.response?.data?.message;
      toast.error(message || "Error al eliminar tarea");
    },
  });

  const addCollaboratorMutation = useMutation({
    mutationFn: (email: string) => addCollaborator(id!, email),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["project", user?.id, id] });
      queryClient.invalidateQueries({ queryKey: ["projects"] });
      toast.success("Colaborador agregado exitosamente");
      setCollaboratorEmail("");
      setIsAddingCollaborator(false);
    },
    onError: (error: unknown) => {
      const message = (error as { response?: { data?: { message?: string } } })
        ?.response?.data?.message;
      toast.error(message || "Error al agregar colaborador");
    },
  });

  const removeCollaboratorMutation = useMutation({
    mutationFn: (userId: string) => removeCollaborator(id!, userId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["project", user?.id, id] });
      queryClient.invalidateQueries({ queryKey: ["projects"] });
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
      toast.success("Colaborador removido exitosamente");
    },
    onError: (error: unknown) => {
      const message = (error as { response?: { data?: { message?: string } } })
        ?.response?.data?.message;
      toast.error(message || "Error al remover colaborador");
    },
  });

  const handleAddCollaborator = (e: React.FormEvent) => {
    e.preventDefault();
    if (collaboratorEmail.trim()) {
      addCollaboratorMutation.mutate(collaboratorEmail.trim());
    }
  };

  const handleRemoveCollaborator = (userId: string) => {
    if (
      window.confirm("¿Estás seguro de que deseas remover a este colaborador?")
    ) {
      removeCollaboratorMutation.mutate(userId);
    }
  };

  const handleCreateTask = () => {
    setEditingTask(undefined);
    setIsTaskFormOpen(true);
  };

  const handleEditTask = (task: Task) => {
    setEditingTask(task);
    setIsTaskFormOpen(true);
  };

  const handleDuplicateTask = (task: Task) => {
    duplicateTaskMutation.mutate(task.id);
  };

  const handleDeleteTask = (task: Task) => {
    if (
      window.confirm(
        `¿Estás seguro de que deseas eliminar la tarea "${task.title}"?`
      )
    ) {
      deleteTaskMutation.mutate(task.id);
    }
  };

  const handleStatusChange = (task: Task, newStatus: Task["status"]) => {
    statusTaskMutation.mutate({ id: task.id, status: newStatus });
  };

  const handleTaskSubmit = async (data: TaskFormData) => {
    if (editingTask) {
      const updateData: UpdateTaskData = {
        title: data.title,
        description: data.description,
        status: data.status,
        priority: data.priority,
        assignedToId: data.assignedToId || undefined,
        dueDate: data.dueDate || undefined,
      };
      updateTaskMutation.mutate({ id: editingTask.id, data: updateData });
    } else {
      const createData: CreateTaskData = {
        title: data.title,
        description: data.description,
        projectId: id!,
        status: data.status,
        priority: data.priority,
        assignedToId: data.assignedToId || undefined,
        dueDate: data.dueDate || undefined,
      };
      createTaskMutation.mutate(createData);
    }
  };

  const isOwner = project?.collaborators?.some(
    (c) => c.userId === user?.id && c.role === "owner"
  );

  const canEditTask = (task: Task) => {
    if (!user || !project) return false;
    return canManageTask(task, user);
  };

  if (isLoading) {
    return (
      <div className="w-full">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <div className="flex items-center justify-center py-12">
            <div className="spinner h-8 w-8"></div>
          </div>
        </div>
      </div>
    );
  }

  if (isError || !project) {
    return (
      <div className="w-full">
        <div className="mx-auto max-w-7xl px-6 py-6">
          <div className="rounded-xl border border-[#D7D7D6] bg-white p-12 text-center">
            <p className="mb-4 text-sm text-red-600">
              Error al cargar el proyecto
            </p>
            <button
              onClick={() => navigate("/projects")}
              className="btn btn-primary"
            >
              Volver a Proyectos
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full">
      <div className="mx-auto max-w-7xl px-6 py-6">
        {/* Header */}
        <div className="mb-6">
          <button
            onClick={() => navigate("/projects")}
            className="mb-4 flex items-center gap-2 text-sm text-gray-600 transition-colors hover:text-[#4FAFC3]"
          >
            <FiArrowLeft className="h-4 w-4" />
            Volver a Proyectos
          </button>
          <h1 className="text-2xl font-bold text-gray-900">{project.name}</h1>
          {project.description && (
            <p className="mt-1 text-sm text-gray-500">{project.description}</p>
          )}
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {/* Información del proyecto */}
          <div className="space-y-6 lg:col-span-2">
            <div className="card">
              <h2 className="mb-4 text-xl font-semibold text-gray-900">
                Información
              </h2>
              <div className="space-y-3 text-sm">
                <div>
                  <span className="font-medium text-gray-700">Creado por:</span>
                  <span className="ml-2 text-gray-600">
                    {(project as ProjectWithRelations).creator?.name || "N/A"}
                  </span>
                </div>
                <div>
                  <span className="font-medium text-gray-700">
                    Fecha de creación:
                  </span>
                  <span className="ml-2 text-gray-600">
                    {new Date(project.createdAt).toLocaleDateString("es-ES", {
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                    })}
                  </span>
                </div>
              </div>
            </div>

            {/* Tareas del proyecto */}
            <div className="card">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-xl font-semibold text-gray-900">Tareas</h2>
                {isAdminOrSuperAdmin(user) &&
                  project.collaborators?.some((c) => c.userId === user?.id) && (
                    <button
                      onClick={handleCreateTask}
                      className="btn btn-primary flex items-center gap-2 text-sm"
                    >
                      <FiPlus className="h-4 w-4" />
                      Nueva Tarea
                    </button>
                  )}
              </div>

              {isLoadingTasks ? (
                <div className="flex items-center justify-center py-8">
                  <FiLoader className="h-6 w-6 animate-spin text-lw-blue" />
                </div>
              ) : tasks.length === 0 ? (
                <div className="py-8 text-center">
                  <p className="mb-4 text-gray-600">
                    No hay tareas en este proyecto
                  </p>
                  {isAdminOrSuperAdmin(user) &&
                    project.collaborators?.some(
                      (c) => c.userId === user?.id
                    ) && (
                      <button
                        onClick={handleCreateTask}
                        className="btn btn-primary"
                      >
                        Crear primera tarea
                      </button>
                    )}
                </div>
              ) : (
                <div className="rounded-xl border border-[#D7D7D6] bg-white">
                  {/* Headers de la tabla */}
                  <div className="flex items-center gap-4 rounded-t-xl border-b border-[#D7D7D6] bg-gray-50 px-4 py-3">
                    <div className="w-6 flex-shrink-0"></div>
                    <div className="flex-1">
                      <span className="text-xs font-semibold uppercase tracking-wide text-gray-700">
                        Nombre
                      </span>
                    </div>
                    <div className="w-32 flex-shrink-0">
                      <span className="text-xs font-semibold uppercase tracking-wide text-gray-700">
                        Asignado
                      </span>
                    </div>
                    <div className="w-32 flex-shrink-0">
                      <span className="text-xs font-semibold uppercase tracking-wide text-gray-700">
                        Estado
                      </span>
                    </div>
                    <div className="w-20 flex-shrink-0"></div>
                  </div>
                  {/* Filas de tareas */}
                  <div className="relative overflow-visible">
                    {tasks.map((task) => (
                      <TaskSimpleRow
                        key={task.id}
                        task={task}
                        onEdit={handleEditTask}
                        onDelete={handleDeleteTask}
                        onDuplicate={handleDuplicateTask}
                        onStatusChange={handleStatusChange}
                        canEdit={canEditTask(task)}
                      />
                    ))}
                  </div>
                  {/* Paginación */}
                  {tasksTotalPages > 1 && (
                    <Pagination
                      currentPage={tasksPage}
                      totalPages={tasksTotalPages}
                      onPageChange={setTasksPage}
                      totalItems={tasksTotal}
                      itemsPerPage={PAGINATION.DEFAULT_LIMIT}
                    />
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Colaboradores */}
          <div className="space-y-6">
            <div className="rounded-xl border border-[#D7D7D6] bg-white p-5">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="flex items-center gap-2 text-base font-semibold text-gray-900">
                  <FiUsers className="h-4 w-4" />
                  Colaboradores
                </h2>
                {canManageCollaborators(user) && (
                  <button
                    onClick={() =>
                      setIsAddingCollaborator(!isAddingCollaborator)
                    }
                    className="btn btn-outline flex items-center gap-2 text-sm"
                  >
                    <FiUserPlus className="h-4 w-4" />
                    Agregar
                  </button>
                )}
              </div>

              {/* Formulario para agregar colaborador */}
              {isAddingCollaborator && isOwner && (
                <form
                  onSubmit={handleAddCollaborator}
                  className="mb-4 space-y-2"
                >
                  <input
                    type="email"
                    value={collaboratorEmail}
                    onChange={(e) => setCollaboratorEmail(e.target.value)}
                    className="input"
                    placeholder="email@ejemplo.com"
                    required
                  />
                  <div className="flex items-center gap-2">
                    <button
                      type="submit"
                      className="btn btn-primary flex-1 text-sm"
                      disabled={addCollaboratorMutation.isPending}
                    >
                      {addCollaboratorMutation.isPending
                        ? "Agregando..."
                        : "Agregar"}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setIsAddingCollaborator(false);
                        setCollaboratorEmail("");
                      }}
                      className="btn btn-outline text-sm"
                    >
                      Cancelar
                    </button>
                  </div>
                </form>
              )}

              {/* Lista de colaboradores */}
              <div className="space-y-2">
                {project.collaborators && project.collaborators.length > 0 ? (
                  project.collaborators.map((collaborator) => (
                    <div
                      key={collaborator.userId}
                      className="flex items-center justify-between rounded-lg bg-gray-50 p-3"
                    >
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-gray-900">
                          {collaborator.user?.name || "Usuario"}
                        </span>
                        {collaborator.role === "owner" && (
                          <FiStar
                            className="h-4 w-4 fill-yellow-600 text-yellow-600"
                            title="Propietario"
                          />
                        )}
                      </div>
                      {isOwner &&
                        collaborator.role !== "owner" &&
                        collaborator.userId !== user?.id && (
                          <button
                            onClick={() =>
                              handleRemoveCollaborator(collaborator.userId)
                            }
                            className="rounded p-1 text-red-600 transition-colors hover:bg-red-50"
                            aria-label="Remover colaborador"
                          >
                            <FiX className="h-4 w-4" />
                          </button>
                        )}
                    </div>
                  ))
                ) : (
                  <p className="py-4 text-center text-sm text-gray-600">
                    No hay colaboradores
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Modal de formulario de tarea */}
        {isTaskFormOpen && project && (
          <TaskForm
            task={editingTask}
            projects={[project]}
            onSubmit={handleTaskSubmit}
            onCancel={() => {
              setIsTaskFormOpen(false);
              setEditingTask(undefined);
            }}
            isLoading={
              createTaskMutation.isPending || updateTaskMutation.isPending
            }
          />
        )}
      </div>
    </div>
  );
}
