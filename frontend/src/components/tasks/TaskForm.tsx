import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import type { Task, Project } from "../../types";
import { Tooltip } from "@components/ui/Tooltip";
import { AIGenerateButton, AISuggestion } from "./AIGenerateButton";
import { useMutation } from "@tanstack/react-query";
import { updateAIContent } from "../../services/aiService";
import {
  FiX,
  FiInfo,
  FiCalendar,
  FiUser,
  FiFlag,
  FiFolder,
} from "react-icons/fi";
import { FORM_LIMITS } from "@constants";

const taskSchema = z.object({
  title: z
    .string()
    .min(1, "El título es requerido")
    .max(255, "Máximo 255 caracteres"),
  description: z
    .string()
    .max(
      FORM_LIMITS.DESCRIPTION_MAX_LENGTH,
      `Máximo ${FORM_LIMITS.DESCRIPTION_MAX_LENGTH} caracteres`
    )
    .optional(),
  projectId: z.string().uuid("Proyecto inválido"),
  status: z.enum(["pendiente", "en_progreso", "completada"]).optional(),
  priority: z.enum(["baja", "media", "alta"]).optional(),
  assignedToId: z
    .string()
    .uuid("ID de usuario inválido")
    .optional()
    .nullable()
    .or(z.literal("").transform(() => null)),
  dueDate: z
    .string()
    .optional()
    .nullable()
    .or(z.literal("").transform(() => null)),
});

export type TaskFormData = z.infer<typeof taskSchema>;

interface TaskFormProps {
  task?: Task;
  projects: Project[];
  onSubmit: (data: TaskFormData) => Promise<void>;
  onCancel: () => void;
  isLoading?: boolean;
}

export const TaskForm = ({
  task,
  projects,
  onSubmit,
  onCancel,
  isLoading = false,
}: TaskFormProps) => {
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
    reset,
  } = useForm<TaskFormData>({
    resolver: zodResolver(taskSchema),
    defaultValues: {
      title: task?.title || "",
      description: task?.description || "",
      projectId: task?.projectId || "",
      status: task?.status || "pendiente",
      priority: task?.priority || "media",
      assignedToId: task?.assignedToId || null,
      dueDate: task?.dueDate ? task.dueDate.split("T")[0] : null,
    },
  });

  const selectedProjectId = watch("projectId");
  const currentProject = projects.find((p) => p.id === selectedProjectId);
  const availableCollaborators = currentProject?.collaborators || [];

  const [aiSuggestion, setAiSuggestion] = useState<{
    content: string;
    contentId: string;
  } | null>(null);

  const updateAIContentMutation = useMutation({
    mutationFn: ({ id, used }: { id: string; used: boolean }) =>
      updateAIContent(id, { used }),
  });

  useEffect(() => {
    if (task) {
      reset({
        title: task.title,
        description: task.description || "",
        projectId: task.projectId,
        status: task.status,
        priority: task.priority,
        assignedToId: task.assignedToId || null,
        dueDate: task.dueDate ? task.dueDate.split("T")[0] : null,
      });
      setAiSuggestion(null);
    } else {
      setAiSuggestion(null);
    }
  }, [task, reset]);

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/40">
      <div className="animate-slide-in-right h-full w-full max-w-2xl overflow-y-auto bg-white shadow-2xl">
        {/* Header */}
        <div className="sticky top-0 z-10 border-b border-secondary-400 bg-white">
          <div className="flex items-center justify-between px-6 py-4">
            <div className="flex items-center gap-3">
              {/* <div className="w-9 h-9 rounded-lg bg-primary-400/10 flex items-center justify-center">
                <FiCheckSquare className="w-5 h-5 text-primary-400" />
              </div> */}
              <h2 className="text-base font-semibold text-gray-900">
                {task ? "Editar Tarea" : "Nueva Tarea"}
              </h2>
            </div>
            <div className="flex items-center gap-2">
              {/* <button
                className="p-2 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-secondary-400/30 transition-colors"
                aria-label="Descargar"
                type="button"
              >
                <FiDownload className="w-4 h-4" />
              </button> */}
              <button
                onClick={onCancel}
                className="rounded-lg p-2 text-gray-400 transition-colors hover:bg-secondary-400/30 hover:text-gray-600"
                aria-label="Cerrar"
                type="button"
              >
                <FiX className="h-5 w-5" />
              </button>
            </div>
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit(onSubmit)} className="p-6">
          {/* Texto introductorio */}
          <p className="mb-6 text-sm text-gray-600">
            {task
              ? "Actualiza la información de la tarea. Los cambios se reflejarán inmediatamente."
              : "Completa la información para crear una nueva tarea. Asigna la tarea a un colaborador del proyecto seleccionado."}
          </p>

          <div className="space-y-5">
            {/* Proyecto */}
            <div>
              <div className="mb-2 flex items-center gap-2">
                <label
                  htmlFor="projectId"
                  className="block text-xs font-medium text-gray-700"
                >
                  Proyecto *
                </label>
                <Tooltip
                  content="Selecciona el proyecto al que pertenecerá esta tarea."
                  position="right"
                  interactive
                >
                  <FiInfo className="h-3.5 w-3.5 cursor-help text-gray-400 transition-colors hover:text-primary-400" />
                </Tooltip>
              </div>
              <div className="relative">
                <FiFolder className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 transform text-gray-400" />
                <select
                  id="projectId"
                  {...register("projectId")}
                  className={`input pl-10 ${errors.projectId ? "input-error" : ""}`}
                  disabled={!!task}
                >
                  <option value="">Selecciona un proyecto</option>
                  {projects.map((project) => (
                    <option key={project.id} value={project.id}>
                      {project.name}
                    </option>
                  ))}
                </select>
              </div>
              {errors.projectId && (
                <p className="mt-1.5 flex items-center gap-1 text-xs text-red-600">
                  <FiInfo className="h-3 w-3" />
                  {errors.projectId.message}
                </p>
              )}
            </div>

            {/* Título */}
            <div>
              <label
                htmlFor="title"
                className="mb-2 block text-xs font-medium text-gray-700"
              >
                Título *
              </label>
              <input
                id="title"
                type="text"
                {...register("title")}
                className={`input ${errors.title ? "input-error" : ""}`}
                placeholder="ej: Implementar sistema de autenticación"
              />
              {errors.title && (
                <p className="mt-1.5 flex items-center gap-1 text-xs text-red-600">
                  <FiInfo className="h-3 w-3" />
                  {errors.title.message}
                </p>
              )}
            </div>

            {/* Descripción */}
            <div>
              <div className="mb-2 flex items-center justify-between">
                <label
                  htmlFor="description"
                  className="block text-xs font-medium text-gray-700"
                >
                  Descripción
                </label>
                {selectedProjectId && (
                  <AIGenerateButton
                    projectId={selectedProjectId}
                    contentType="task"
                    taskTitle={watch("title")}
                    onSuggestionGenerated={(content, contentId) => {
                      setAiSuggestion({ content, contentId });
                    }}
                    onContentGenerated={(content) => {
                      setValue("description", content);
                      setAiSuggestion(null);
                    }}
                    onContentDiscarded={() => {
                      setAiSuggestion(null);
                    }}
                  />
                )}
              </div>

              {aiSuggestion && (
                <AISuggestion
                  content={aiSuggestion.content}
                  contentId={aiSuggestion.contentId}
                  onUse={() => {
                    updateAIContentMutation.mutate(
                      { id: aiSuggestion.contentId, used: true },
                      {
                        onSuccess: () => {
                          setValue("description", aiSuggestion.content);
                          setAiSuggestion(null);
                        },
                      }
                    );
                  }}
                  onDiscard={() => {
                    updateAIContentMutation.mutate(
                      { id: aiSuggestion.contentId, used: false },
                      {
                        onSuccess: () => {
                          setAiSuggestion(null);
                        },
                      }
                    );
                  }}
                  onUpdateContent={(id, used) => {
                    updateAIContentMutation.mutate({ id, used });
                  }}
                />
              )}

              <textarea
                id="description"
                {...register("description")}
                rows={4}
                className={`input resize-none ${errors.description ? "input-error" : ""}`}
                placeholder="ej: Implementar JWT para autenticación de usuarios con refresh tokens"
              />
              {errors.description && (
                <p className="mt-1.5 flex items-center gap-1 text-xs text-red-600">
                  <FiInfo className="h-3 w-3" />
                  {errors.description.message}
                </p>
              )}
              <p className="mt-1.5 text-xs text-gray-500">
                Opcional. Proporciona detalles adicionales sobre la tarea.
              </p>
            </div>

            {/* Sección: Asignar Estado y Prioridad */}
            <div>
              <h3 className="mb-3 text-sm font-semibold text-gray-900">
                Asignar Estado y Prioridad
              </h3>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="status"
                    className="mb-2 block text-sm font-medium text-gray-700"
                  >
                    Estado
                  </label>
                  <select
                    id="status"
                    {...register("status")}
                    className={`w-full rounded-lg border border-secondary-400 px-4 py-2.5 transition-all focus:border-transparent focus:outline-none focus:ring-2 focus:ring-primary-400 ${
                      errors.status ? "border-red-500 focus:ring-red-500" : ""
                    }`}
                  >
                    <option value="pendiente">Pendiente</option>
                    <option value="en_progreso">En Progreso</option>
                    <option value="completada">Completada</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="priority"
                    className="mb-2 block text-sm font-medium text-gray-700"
                  >
                    Prioridad
                  </label>
                  <div className="relative">
                    <FiFlag className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 transform text-gray-400" />
                    <select
                      id="priority"
                      {...register("priority")}
                      className={`w-full rounded-lg border border-secondary-400 px-4 py-2.5 pl-11 transition-all focus:border-transparent focus:outline-none focus:ring-2 focus:ring-primary-400 ${
                        errors.priority
                          ? "border-red-500 focus:ring-red-500"
                          : ""
                      }`}
                    >
                      <option value="baja">Baja</option>
                      <option value="media">Media</option>
                      <option value="alta">Alta</option>
                    </select>
                  </div>
                </div>
              </div>
            </div>

            {/* Sección: Asignación */}
            <div>
              <h3 className="mb-3 text-sm font-semibold text-gray-900">
                Asignación
              </h3>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <div className="mb-2 flex items-center gap-2">
                    <label
                      htmlFor="assignedToId"
                      className="block text-sm font-medium text-gray-700"
                    >
                      Asignado a
                    </label>
                    <Tooltip
                      content="Solo puedes asignar a colaboradores del proyecto seleccionado."
                      position="right"
                      interactive
                    >
                      <FiInfo className="h-3.5 w-3.5 cursor-help text-gray-400 transition-colors hover:text-primary-400" />
                    </Tooltip>
                  </div>
                  <div className="relative">
                    <FiUser className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 transform text-gray-400" />
                    <select
                      id="assignedToId"
                      {...register("assignedToId")}
                      className={`w-full rounded-lg border border-secondary-400 px-4 py-2.5 pl-11 transition-all focus:border-transparent focus:outline-none focus:ring-2 focus:ring-primary-400 ${
                        errors.assignedToId
                          ? "border-red-500 focus:ring-red-500"
                          : ""
                      }`}
                    >
                      <option value="">Sin asignar</option>
                      {availableCollaborators.map((collaborator) => (
                        <option
                          key={collaborator.userId}
                          value={collaborator.userId}
                        >
                          {collaborator.user?.name || "Usuario"}
                        </option>
                      ))}
                    </select>
                  </div>
                  {availableCollaborators.length === 0 && selectedProjectId && (
                    <p className="mt-2 flex items-center gap-1 text-xs text-gray-500">
                      <FiInfo className="h-3 w-3" />
                      El proyecto seleccionado no tiene colaboradores.
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="dueDate"
                    className="mb-2 block text-sm font-medium text-gray-700"
                  >
                    Fecha Límite
                  </label>
                  <div className="relative">
                    <FiCalendar className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 transform text-gray-400" />
                    <input
                      id="dueDate"
                      type="date"
                      {...register("dueDate")}
                      className={`w-full rounded-lg border border-secondary-400 px-4 py-2.5 pl-11 transition-all focus:border-transparent focus:outline-none focus:ring-2 focus:ring-primary-400 ${
                        errors.dueDate
                          ? "border-red-500 focus:ring-red-500"
                          : ""
                      }`}
                    />
                  </div>
                  <p className="mt-2 text-xs text-gray-500">
                    Opcional. Fecha límite para completar la tarea.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Botones de acción */}
          <div className="sticky bottom-0 -mx-6 mt-8 border-t border-secondary-400 bg-white px-6 pt-6">
            <div className="flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={onCancel}
                className="rounded-lg border border-secondary-400 bg-white px-5 py-2.5 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
                disabled={isLoading}
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="rounded-lg bg-primary-400 px-5 py-2.5 text-sm font-medium text-white shadow-sm transition-colors hover:bg-primary-500 disabled:cursor-not-allowed disabled:opacity-50"
                disabled={isLoading}
              >
                {isLoading ? (
                  <span className="flex items-center gap-2">
                    <div className="spinner h-3.5 w-3.5 border-white"></div>
                    <span>Guardando...</span>
                  </span>
                ) : task ? (
                  "Actualizar tarea"
                ) : (
                  "Crear tarea"
                )}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
