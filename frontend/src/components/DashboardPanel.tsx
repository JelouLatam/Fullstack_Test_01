import { PRIORITY_LABEL, STATUS_LABEL, type Dashboard, type TaskPriority, type TaskStatus } from "../types";

const STATUS_HEX: Record<TaskStatus, string> = { pendiente: "#e7d9d2", en_progreso: "#f97316", completada: "#7c3aed" };
const PRIORITY_BAR: Record<TaskPriority, string> = { alta: "bg-rose-600", media: "bg-orange-400", baja: "bg-amber-200" };
const CARD = "rounded-2xl border border-sunset-line bg-white p-5 shadow-sm";

/** Dona hecha solo con CSS (conic-gradient): evita sumar una librería de gráficos al bundle. */
function Donut({ data, total }: { data: Record<TaskStatus, number>; total: number }) {
  let acc = 0;
  const stops = (Object.keys(STATUS_LABEL) as TaskStatus[]).map((k) => {
    const from = total ? (acc / total) * 100 : 0;
    acc += data[k];
    const to = total ? (acc / total) * 100 : 0;
    return `${STATUS_HEX[k]} ${from}% ${to}%`;
  });
  return (
    <div role="img" aria-label="Gráfico de tareas por estado" className="flex h-28 w-28 shrink-0 items-center justify-center rounded-full" style={{ background: `conic-gradient(${stops.join(",")})` }}>
      <div className="flex h-[74px] w-[74px] flex-col items-center justify-center rounded-full bg-white">
        <span className="text-xl font-bold">{total}</span>
        <span className="text-[10px] text-sunset-muted">tareas</span>
      </div>
    </div>
  );
}

export function DashboardPanel({ dashboard }: { dashboard: Dashboard }) {
  const t = dashboard.tasks;
  const done = t.byStatus.completada;
  return (
    <section aria-label="Resumen general" className="space-y-4">
      <div className="grid gap-4 lg:grid-cols-3">
        <div className="flex min-h-[200px] flex-col justify-between rounded-2xl bg-gradient-to-br from-orange-500 to-rose-600 p-5 text-white shadow-sm">
          <p className="text-sm font-semibold">Avance global</p>
          <div>
            <p className="text-5xl font-bold leading-none">{t.completionRate}%</p>
            <p className="mt-1 text-xs opacity-90">{done} de {t.total} tareas completadas</p>
          </div>
          <div className="h-2 rounded-full bg-white/30"><div className="h-2 rounded-full bg-white" style={{ width: `${t.completionRate}%` }} /></div>
        </div>

        <div className={`${CARD} flex flex-col`}>
          <h3 className="mb-3 text-sm font-semibold">Tareas por estado</h3>
          <div className="flex flex-1 items-center gap-5">
            <Donut data={t.byStatus} total={t.total} />
            <ul className="flex-1 space-y-2 text-xs text-sunset-muted">
              {(Object.keys(STATUS_LABEL) as TaskStatus[]).map((k) => (
                <li key={k} className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-sm" style={{ background: STATUS_HEX[k] }} />
                  <span className="flex-1">{STATUS_LABEL[k]}</span>
                  <span className="font-semibold text-sunset-ink">{t.byStatus[k]}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="flex min-h-[200px] flex-col justify-between rounded-2xl bg-gradient-to-br from-violet-700 to-fuchsia-600 p-5 text-white shadow-sm">
          <p className="text-sm font-semibold">Para esta semana</p>
          <div className="flex gap-8">
            <div><p className="text-3xl font-bold">{t.overdue}</p><p className="text-xs opacity-90">Vencidas</p></div>
            <div><p className="text-3xl font-bold">{dashboard.assignedToMe.total}</p><p className="text-xs opacity-90">Mis tareas</p></div>
          </div>
          <p className="text-xs opacity-90">{t.unassigned} sin responsable</p>
        </div>
      </div>

      <div className={CARD}>
        <h3 className="mb-4 text-sm font-semibold">Tareas por prioridad</h3>
        <ul className="grid gap-4 sm:grid-cols-3">
          {(Object.keys(PRIORITY_LABEL) as TaskPriority[]).reverse().map((k) => (
            <li key={k}>
              <div className="mb-1 flex justify-between text-xs text-sunset-muted"><span>{PRIORITY_LABEL[k]}</span><b className="text-sunset-ink">{t.byPriority[k]}</b></div>
              <div className="h-2 overflow-hidden rounded-full bg-orange-50">
                <div className={`h-full rounded-full ${PRIORITY_BAR[k]}`} style={{ width: t.total ? `${(t.byPriority[k] / t.total) * 100}%` : "0%" }} />
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
