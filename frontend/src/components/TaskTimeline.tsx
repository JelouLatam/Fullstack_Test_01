import { Avatar } from "./Layout";
import type { Task, TaskPriority } from "../types";

const DAYS = 14;
const BAR: Record<TaskPriority, string> = {
  alta: "border-rose-500 bg-rose-100 text-rose-800",
  media: "border-orange-400 bg-orange-100 text-orange-800",
  baja: "border-amber-300 bg-amber-50 text-amber-800",
};
const WEEKDAY = ["D", "L", "M", "X", "J", "V", "S"];

const utcDay = (iso: string) => {
  const [y, m, d] = iso.slice(0, 10).split("-").map(Number);
  return Date.UTC(y, m - 1, d) / 86_400_000;
};
const localToday = () => {
  const n = new Date();
  return Date.UTC(n.getFullYear(), n.getMonth(), n.getDate()) / 86_400_000;
};

interface Props {
  tasks: Task[];
  selectedId: number | null;
  onSelect: (t: Task) => void;
}

/**
 * Cronograma de las próximas 2 semanas. El modelo no tiene fecha de inicio, así que cada barra va
 * desde hoy hasta la fecha límite; las vencidas se marcan en rojo y las tareas sin fecha van aparte.
 */
export function TaskTimeline({ tasks, selectedId, onSelect }: Props) {
  const today = localToday();
  const days = Array.from({ length: DAYS }, (_, i) => new Date((today + i) * 86_400_000));
  const dated = tasks.filter((t) => t.dueDate).sort((a, b) => a.dueDate!.localeCompare(b.dueDate!));
  const undated = tasks.filter((t) => !t.dueDate);
  const gridCols = { gridTemplateColumns: `repeat(${DAYS}, minmax(34px, 1fr))` };

  return (
    <div className="overflow-hidden rounded-2xl border border-sunset-line bg-white shadow-sm">
      <div className="overflow-x-auto">
        <div className="min-w-[760px]">
          <div className="flex border-b border-sunset-line bg-sunset-bg">
            <div className="w-44 shrink-0 px-3 py-2 text-[11px] font-semibold uppercase tracking-wide text-slate-400">Tarea</div>
            <div className="grid flex-1" style={gridCols}>
              {days.map((d, i) => (
                <div key={i} className="py-1.5 text-center text-[11px] text-sunset-muted">
                  {i === 0 ? <span className="rounded-md bg-rose-500 px-1.5 py-0.5 font-semibold text-white">Hoy</span> : <><span className="block">{WEEKDAY[d.getUTCDay()]}</span><span className="font-semibold text-sunset-ink">{d.getUTCDate()}</span></>}
                </div>
              ))}
            </div>
          </div>

          {dated.map((t) => {
            const idx = utcDay(t.dueDate!) - today;
            const overdue = idx < 0 && t.status !== "completada";
            const done = t.status === "completada";
            const outOfRange = idx >= DAYS;
            const end = Math.min(Math.max(idx, 0), DAYS - 1);
            return (
              <div key={t.id} className={`flex items-center border-b border-sunset-line last:border-b-0 ${selectedId === t.id ? "bg-indigo-50" : ""}`}>
                <div className="flex w-44 shrink-0 items-center gap-2 px-3 py-2 text-xs font-medium">
                  {t.assignee ? <Avatar name={t.assignee.name} size={20} /> : <span className="h-5 w-5 rounded-full bg-slate-200" />}
                  <button onClick={() => onSelect(t)} className={`truncate text-left hover:text-indigo-700 ${done ? "text-slate-400 line-through" : ""}`}>{t.title}</button>
                </div>
                <div className="grid h-11 flex-1 items-center" style={gridCols}>
                  {idx < 0 && !overdue ? (
                    <span className="col-span-full px-2 text-[11px] text-slate-400">Completada el {t.dueDate}</span>
                  ) : (
                    <button
                      onClick={() => onSelect(t)}
                      title={`${t.title} · vence ${t.dueDate}`}
                      style={{ gridColumn: `1 / span ${Math.max(end + 1, 3)}` }}
                      className={`truncate rounded-lg border px-2 py-1 text-left text-[11px] font-semibold ${overdue ? "border-red-600 bg-red-100 text-red-800" : BAR[t.priority]} ${done ? "opacity-50" : ""}`}
                    >
                      {overdue ? `Vencida (${t.dueDate})` : outOfRange ? `Vence ${t.dueDate} →` : `Vence ${t.dueDate}`}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
      {dated.length === 0 && <p className="p-6 text-center text-sm text-sunset-muted">Ninguna tarea tiene fecha límite.</p>}
      {undated.length > 0 && (
        <div className="border-t border-sunset-line bg-sunset-bg px-4 py-3 text-xs text-sunset-muted">
          <span className="font-semibold text-slate-600">Sin fecha límite ({undated.length}):</span>{" "}
          {undated.map((t, i) => (
            <span key={t.id}><button onClick={() => onSelect(t)} className="underline hover:text-indigo-700">{t.title}</button>{i < undated.length - 1 && ", "}</span>
          ))}
        </div>
      )}
    </div>
  );
}
