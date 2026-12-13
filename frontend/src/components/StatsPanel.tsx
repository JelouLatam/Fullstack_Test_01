import { PRIORITY_LABEL, STATUS_LABEL, type Stats, type TaskPriority, type TaskStatus } from "../types";

const STATUS_COLOR: Record<TaskStatus, string> = { pendiente: "bg-slate-400", en_progreso: "bg-orange-500", completada: "bg-violet-600" };
const PRIORITY_COLOR: Record<TaskPriority, string> = { baja: "bg-slate-400", media: "bg-amber-500", alta: "bg-red-500" };

function Card({ label, value, tone = "text-slate-900" }: { label: string; value: string | number; tone?: string }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4">
      <p className="text-xs uppercase tracking-wide text-slate-500">{label}</p>
      <p className={`mt-1 text-2xl font-bold ${tone}`}>{value}</p>
    </div>
  );
}

/** Barra horizontal con una etiqueta y su número (sin librerías de gráficos: menos peso). */
function Bars<T extends string>({ title, data, labels, colors, total }: { title: string; data: Record<T, number>; labels: Record<T, string>; colors: Record<T, string>; total: number }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4">
      <h3 className="mb-3 text-sm font-semibold text-slate-700">{title}</h3>
      <ul className="space-y-2">
        {(Object.keys(labels) as T[]).map((key) => (
          <li key={key}>
            <div className="mb-1 flex justify-between text-xs text-slate-600">
              <span>{labels[key]}</span>
              <span>{data[key]}</span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-slate-100">
              <div className={`h-full ${colors[key]}`} style={{ width: total ? `${(data[key] / total) * 100}%` : "0%" }} />
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function StatsPanel({ stats }: { stats: Stats }) {
  return (
    <section aria-label="Estadísticas" className="space-y-3">
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Card label="Tareas" value={stats.total} />
        <Card label="Avance" value={`${stats.completionRate}%`} tone="text-violet-600" />
        <Card label="Vencidas" value={stats.overdue} tone={stats.overdue ? "text-red-600" : undefined} />
        <Card label="Sin asignar" value={stats.unassigned} />
      </div>
      <div className="grid gap-3 md:grid-cols-2">
        <Bars title="Por estado" data={stats.byStatus} labels={STATUS_LABEL} colors={STATUS_COLOR} total={stats.total} />
        <Bars title="Por prioridad" data={stats.byPriority} labels={PRIORITY_LABEL} colors={PRIORITY_COLOR} total={stats.total} />
      </div>
    </section>
  );
}
