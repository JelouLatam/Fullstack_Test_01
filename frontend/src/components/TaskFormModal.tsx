import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { tasksApi } from "../api/projects";
import { getErrorMessage } from "../lib/errors";
import { PRIORITY_LABEL, STATUS_LABEL, type Task, type User } from "../types";
import { Modal } from "./Modal";
import { Field, inputClass, primaryButton, secondaryButton } from "./ui";

const schema = z.object({
  title: z.string().trim().min(2, "Mínimo 2 caracteres").max(200),
  description: z.string().trim().max(5000).optional(),
  status: z.enum(["pendiente", "en_progreso", "completada"]),
  priority: z.enum(["baja", "media", "alta"]),
  assigneeId: z.string(),
  dueDate: z.string(),
});
type FormValues = z.infer<typeof schema>;

interface Props {
  projectId: number;
  members: User[];
  /** Si se pasa una tarea, el modal edita; si no, crea. */
  task?: Task;
  onClose: () => void;
  onSaved: () => void;
}

export function TaskFormModal({ projectId, members, task, onClose, onSaved }: Props) {
  const [serverError, setServerError] = useState("");
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      title: task?.title ?? "",
      description: task?.description ?? "",
      status: task?.status ?? "pendiente",
      priority: task?.priority ?? "media",
      assigneeId: task?.assignee ? String(task.assignee.id) : "",
      dueDate: task?.dueDate ?? "",
    },
  });

  const onSubmit = handleSubmit(async (v) => {
    setServerError("");
    const payload = {
      title: v.title,
      description: v.description || null,
      status: v.status,
      priority: v.priority,
      assigneeId: v.assigneeId ? Number(v.assigneeId) : null,
      dueDate: v.dueDate || null,
    };
    try {
      if (task) await tasksApi.update(projectId, task.id, payload);
      else await tasksApi.create(projectId, payload);
      onSaved();
    } catch (e) {
      setServerError(getErrorMessage(e));
    }
  });

  return (
    <Modal title={task ? "Editar tarea" : "Nueva tarea"} onClose={onClose}>
      <form onSubmit={onSubmit} className="space-y-3" noValidate>
        <Field label="Título" error={errors.title?.message}>
          <input autoFocus className={inputClass} {...register("title")} />
        </Field>
        <Field label="Descripción" error={errors.description?.message}>
          <textarea rows={3} className={inputClass} {...register("description")} />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Estado">
            <select className={inputClass} {...register("status")}>
              {Object.entries(STATUS_LABEL).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
            </select>
          </Field>
          <Field label="Prioridad">
            <select className={inputClass} {...register("priority")}>
              {Object.entries(PRIORITY_LABEL).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
            </select>
          </Field>
          <Field label="Responsable">
            <select className={inputClass} {...register("assigneeId")}>
              <option value="">Sin asignar</option>
              {members.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
            </select>
          </Field>
          <Field label="Fecha límite">
            <input type="date" className={inputClass} {...register("dueDate")} />
          </Field>
        </div>
        {serverError && <p role="alert" className="text-sm text-red-600">{serverError}</p>}
        <div className="flex justify-end gap-2 pt-2">
          <button type="button" onClick={onClose} className={secondaryButton}>Cancelar</button>
          <button type="submit" disabled={isSubmitting} className={primaryButton}>{isSubmitting ? "Guardando..." : "Guardar"}</button>
        </div>
      </form>
    </Modal>
  );
}
