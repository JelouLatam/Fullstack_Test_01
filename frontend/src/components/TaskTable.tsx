import { Avatar } from "./Layout";
import { PriorityBadge, StatusBadge } from "./ui";
import { STATUS_LABEL, type Task, type TaskStatus } from "../types";

interface Props {
  tasks: Task[];
  selectedId: number | null;
  isOverdue: (t: Task) => boolean;
  onSelect: (t: Task) => void;
}

const COLS = "grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 sm:grid-cols-[22px_minmax(0,1fr)_110px_84px_36px_92px]";

/** Lista en forma de tabla, agrupada por estado (la agrupación es sobre las tareas de la página actual). */
export function TaskTable({ tasks, selectedId, isOverdue, onSelect }: Props) {
  return (
    <div role="table" aria-label="Tareas" className="overflow-hidden rounded-2xl border border-sunset-line bg-white shadow-sm">
      <div role="row" className={`${COLS} hidden border-b border-sunset-line px-4 py-2 text-[11px] font-semibold uppercase tracking-wide text-slate-400 sm:grid`}>
        <span role="columnheader" />
        <span role="columnheader">Tarea</span>
        <span role="columnheader">Estado</span>
        <span role="columnheader">Prioridad</span>
        <span role="columnheader" />
        <span role="columnheader">Vence</span>
      </div>
      {(Object.keys(STATUS_LABEL) as TaskStatus[]).map((status) => {
        const items = tasks.filter((t) => t.status === status);
        if (items.length === 0) return null;
        return (
          <div key={status} role="rowgroup">
            <div className="border-b border-sunset-line bg-sunset-bg px-4 py-2 text-xs font-semibold text-slate-600">
              ▾ {STATUS_LABEL[status]} <span className="font-medium text-slate-400">({items.length})</span>
            </div>
            {items.map((t) => {
              const overdue = isOverdue(t);
              const done = t.status === "completada";
              return (
                <div key={t.id} role="row" className={`${COLS} border-b border-sunset-line px-4 py-2.5 text-sm last:border-b-0 ${selectedId === t.id ? "bg-indigo-50" : "hover:bg-sunset-bg/60"}`}>
                  <span aria-hidden="true" className={`hidden h-4 w-4 rounded border-[1.5px] sm:block ${done ? "border-violet-600 bg-violet-600" : "border-slate-300"}`} />
                  <button role="cell" onClick={() => onSelect(t)} className={`truncate text-left font-medium hover:text-indigo-700 ${done ? "text-slate-400 line-through" : ""}`}>
                    {t.title}
                  </button>
                  <span role="cell" className="hidden sm:block"><StatusBadge status={t.status} /></span>
                  <span role="cell" className="hidden sm:block"><PriorityBadge priority={t.priority} /></span>
                  <span role="cell" className="hidden sm:block">{t.assignee ? <span title={t.assignee.name}><Avatar name={t.assignee.name} size={24} /></span> : <span className="text-slate-300">—</span>}</span>
                  <span role="cell" className={`text-xs ${overdue ? "font-semibold text-red-600" : "text-sunset-muted"}`}>{t.dueDate ?? "—"}{overdue && " ⚠"}</span>
                </div>
              );
            })}
          </div>
        );
      })}
    </div>
  );
}
