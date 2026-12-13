import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { projectsApi } from "../api/projects";
import { getErrorMessage } from "../lib/errors";
import type { Project } from "../types";
import { Modal } from "./Modal";
import { Field, inputClass, primaryButton, secondaryButton } from "./ui";

const schema = z.object({
  name: z.string().trim().min(2, "Mínimo 2 caracteres").max(120),
  description: z.string().trim().max(2000).optional(),
});

interface Props {
  /** Si se pasa un proyecto, el modal edita; si no, crea. */
  project?: Project;
  onClose: () => void;
  onSaved: () => void;
}

export function ProjectFormModal({ project, onClose, onSaved }: Props) {
  const [serverError, setServerError] = useState("");
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema),
    defaultValues: { name: project?.name ?? "", description: project?.description ?? "" },
  });

  const onSubmit = handleSubmit(async (data) => {
    setServerError("");
    const payload = { name: data.name, description: data.description || null };
    try {
      if (project) await projectsApi.update(project.id, payload);
      else await projectsApi.create(payload);
      onSaved();
    } catch (e) {
      setServerError(getErrorMessage(e));
    }
  });

  return (
    <Modal title={project ? "Editar proyecto" : "Nuevo proyecto"} onClose={onClose}>
      <form onSubmit={onSubmit} className="space-y-3" noValidate>
        <Field label="Nombre" error={errors.name?.message}>
          <input autoFocus className={inputClass} {...register("name")} />
        </Field>
        <Field label="Descripción (opcional)" error={errors.description?.message}>
          <textarea rows={3} className={inputClass} {...register("description")} />
        </Field>
        {serverError && <p role="alert" className="text-sm text-red-600">{serverError}</p>}
        <div className="flex justify-end gap-2">
          <button type="button" onClick={onClose} className={secondaryButton}>Cancelar</button>
          <button type="submit" disabled={isSubmitting} className={primaryButton}>{isSubmitting ? "Guardando..." : "Guardar"}</button>
        </div>
      </form>
    </Modal>
  );
}
