import { Avatar } from "./Layout";
import { PriorityBadge } from "./ui";
import { STATUS_LABEL, type Task, type TaskStatus } from "../types";

const COLUMN_DOT: Record<TaskStatus, string> = { pendiente: "bg-stone-400", en_progreso: "bg-orange-500", completada: "bg-violet-600" };

interface Props {
  tasks: Task[];
  selectedId: number | null;
  isOverdue: (t: Task) => boolean;
  onSelect: (t: Task) => void;
  onStatus: (t: Task, s: TaskStatus) => void;
}

/** Tablero con una columna por estado. El estado se cambia con el selector de cada tarjeta. */
export function TaskBoard({ tasks, selectedId, isOverdue, onSelect, onStatus }: Props) {
  return (
    <div className="grid gap-3 md:grid-cols-3">
      {(Object.keys(STATUS_LABEL) as TaskStatus[]).map((status) => {
        const items = tasks.filter((t) => t.status === status);
        return (
          <section key={status} aria-label={`Columna ${STATUS_LABEL[status]}`} className="rounded-2xl border border-white bg-white/60 p-3">
            <h3 className="mb-3 flex items-center gap-2 px-1 text-sm font-semibold">
              <span className={`h-2.5 w-2.5 rounded-full ${COLUMN_DOT[status]}`} />
              {STATUS_LABEL[status]} <span className="font-normal text-sunset-muted">{items.length}</span>
            </h3>
            <ul className="space-y-2">
              {items.map((t) => (
                <li key={t.id} className={`rounded-xl bg-white p-3 shadow-sm ring-1 ${selectedId === t.id ? "ring-indigo-400" : "ring-sunset-line"}`}>
                  <button onClick={() => onSelect(t)} className={`text-left text-sm font-semibold hover:text-indigo-700 ${status === "completada" ? "text-slate-400 line-through" : ""}`}>
                    {t.title}
                  </button>
                  <div className="mt-2 flex items-center justify-between gap-2">
                    <PriorityBadge priority={t.priority} />
                    <span className={`flex items-center gap-1.5 text-xs ${isOverdue(t) ? "font-semibold text-red-600" : "text-sunset-muted"}`}>
                      {t.dueDate}
                      {t.assignee && <Avatar name={t.assignee.name} size={20} />}
                    </span>
                  </div>
                  <select aria-label={`Mover ${t.title}`} value={t.status} onChange={(e) => onStatus(t, e.target.value as TaskStatus)} className="mt-2 w-full rounded border border-slate-200 bg-white px-1.5 py-1 text-xs text-sunset-muted">
                    {Object.entries(STATUS_LABEL).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                  </select>
                </li>
              ))}
              {items.length === 0 && <li className="px-1 py-4 text-center text-xs text-sunset-muted">Sin tareas</li>}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
