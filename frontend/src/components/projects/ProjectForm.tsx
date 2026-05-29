import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import type { Project } from "../../types";
import { FiX, FiInfo } from "react-icons/fi";

const projectSchema = z.object({
  name: z
    .string()
    .min(1, "El nombre es requerido")
    .max(255, "Máximo 255 caracteres"),
  description: z.string().max(1000, "Máximo 1000 caracteres").optional(),
});

type ProjectFormData = z.infer<typeof projectSchema>;

interface ProjectFormProps {
  project?: Project;
  onSubmit: (data: ProjectFormData) => Promise<void>;
  onCancel: () => void;
  isLoading?: boolean;
}

export const ProjectForm = ({
  project,
  onSubmit,
  onCancel,
  isLoading = false,
}: ProjectFormProps) => {
  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<ProjectFormData>({
    resolver: zodResolver(projectSchema),
    defaultValues: {
      name: project?.name || "",
      description: project?.description || "",
    },
  });

  useEffect(() => {
    if (project) {
      reset({
        name: project.name,
        description: project.description || "",
      });
    }
  }, [project, reset]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-xl border border-secondary-400 bg-white shadow-card-hover">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-secondary-400 px-6 py-4">
          <div className="flex items-center gap-2">
            {/* <div className="w-8 h-8 rounded-lg bg-primary-400/10 flex items-center justify-center">
              <FiFolder className="w-4 h-4 text-primary-400" />
            </div>*/}
            <h2 className="text-sm font-semibold text-gray-900">
              {project ? "Editar Proyecto" : "Nuevo Proyecto"}
            </h2>
          </div>
          <button
            onClick={onCancel}
            className="rounded-lg p-1.5 text-gray-400 transition-colors hover:bg-secondary-400/30 hover:text-gray-600"
            aria-label="Cerrar"
          >
            <FiX className="h-4 w-4" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit(onSubmit)} className="p-6">
          {/* Texto introductoro */}
          <p className="mb-5 text-xs text-gray-600">
            {project
              ? "Actualiza la información de tu proyecto. Los cambios se reflejarán inmediatamente."
              : "Completa la información básica para crear tu proyecto. Podrás agregar colaboradores después."}
          </p>

          <div className="space-y-5">
            {/* Nombre del Proyecto */}
            <div>
              <label
                htmlFor="name"
                className="mb-2 block text-xs font-medium text-gray-700"
              >
                Nombre del Proyecto *
              </label>
              <input
                id="name"
                type="text"
                {...register("name")}
                className={`input ${errors.name ? "input-error" : ""}`}
                placeholder="ej: Proyecto de Desarrollo Web"
              />
              {errors.name && (
                <p className="mt-1.5 flex items-center gap-1 text-xs text-red-600">
                  <FiInfo className="h-3 w-3" />
                  {errors.name.message}
                </p>
              )}
            </div>

            {/* Descripción */}
            <div>
              <label
                htmlFor="description"
                className="mb-2 block text-xs font-medium text-gray-700"
              >
                Descripción
              </label>
              <textarea
                id="description"
                {...register("description")}
                rows={4}
                className={`input resize-none ${errors.description ? "input-error" : ""}`}
                placeholder="ej: Proyecto para desarrollar una aplicación web moderna con React y Node.js"
              />
              {errors.description && (
                <p className="mt-1.5 flex items-center gap-1 text-xs text-red-600">
                  <FiInfo className="h-3 w-3" />
                  {errors.description.message}
                </p>
              )}
              <p className="mt-1.5 text-xs text-gray-500">
                Opcional. Describe el propósito y objetivos del proyecto.
              </p>
            </div>
          </div>

          {/* Botones de acción */}
          <div className="mt-6 flex items-center justify-end gap-3 border-t border-secondary-400 pt-6">
            <button
              type="button"
              onClick={onCancel}
              className="rounded-lg border border-secondary-400 bg-white px-4 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-secondary-400/30 disabled:cursor-not-allowed disabled:opacity-50"
              disabled={isLoading}
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="rounded-lg bg-primary-400 px-4 py-2 text-sm font-medium text-white shadow-soft transition-colors hover:bg-primary-500 disabled:cursor-not-allowed disabled:opacity-50"
              disabled={isLoading}
            >
              {isLoading ? (
                <span className="flex items-center gap-2">
                  <div className="spinner h-3.5 w-3.5 border-white"></div>
                  <span>Guardando...</span>
                </span>
              ) : project ? (
                "Actualizar proyecto"
              ) : (
                "Crear proyecto"
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
