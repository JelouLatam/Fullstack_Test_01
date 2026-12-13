import { Avatar } from "./Layout";
import { dangerButton, PriorityBadge, secondaryButton, StatusBadge } from "./ui";
import { STATUS_LABEL, type Task, type TaskStatus } from "../types";

interface Props {
  task: Task;
  overdue: boolean;
  canDelete: boolean;
  onClose: () => void;
  onEdit: () => void;
  onDelete: () => void;
  onStatus: (s: TaskStatus) => void;
}

const Row = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <div className="flex items-center py-2 text-sm">
    <span className="w-28 shrink-0 text-sunset-muted">{label}</span>
    <div className="min-w-0">{children}</div>
  </div>
);

/** Panel lateral con el detalle de una tarea (reemplaza temporalmente al panel de miembros). */
export function TaskDetail({ task, overdue, canDelete, onClose, onEdit, onDelete, onStatus }: Props) {
  return (
    <section aria-label="Detalle de la tarea" className="rounded-2xl border border-sunset-line bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between text-xs text-sunset-muted">
        <span>Detalle de la tarea</span>
        <button onClick={onClose} aria-label="Cerrar detalle" className="rounded px-1.5 py-0.5 hover:bg-slate-100">✕</button>
      </div>
      <h2 className="mb-2 mt-2 text-lg font-bold leading-snug">{task.title}</h2>
      <div className="divide-y divide-sunset-line">
        <Row label="Estado"><StatusBadge status={task.status} /></Row>
        <Row label="Prioridad"><PriorityBadge priority={task.priority} /></Row>
        <Row label="Responsable">
          {task.assignee ? <span className="flex items-center gap-2"><Avatar name={task.assignee.name} size={22} />{task.assignee.name}</span> : <span className="text-sunset-muted">Sin asignar</span>}
        </Row>
        <Row label="Fecha límite">
          {task.dueDate ? <span className={overdue ? "font-semibold text-red-600" : ""}>{task.dueDate}{overdue && " · vencida"}</span> : <span className="text-sunset-muted">Sin fecha</span>}
        </Row>
        <Row label="Creada por">{task.createdBy.name}</Row>
      </div>
      <p className="mb-1 mt-3 text-xs font-semibold">Descripción</p>
      <p className="text-sm leading-relaxed text-sunset-muted">{task.description || "Sin descripción"}</p>

      <label className="mt-4 block text-xs font-semibold" htmlFor="detail-status">Cambiar estado</label>
      <select id="detail-status" value={task.status} onChange={(e) => onStatus(e.target.value as TaskStatus)} className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm">
        {Object.entries(STATUS_LABEL).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
      </select>
      <div className="mt-4 flex gap-2">
        <button onClick={onEdit} className={`${secondaryButton} flex-1`}>Editar</button>
        {canDelete && <button onClick={onDelete} className={dangerButton}>Eliminar</button>}
      </div>
    </section>
  );
}
