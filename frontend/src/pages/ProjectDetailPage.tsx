import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { projectsApi, tasksApi } from "../api/projects";
import { ConfirmModal } from "../components/ConfirmModal";
import { ProjectFormModal } from "../components/ProjectFormModal";
import { MembersPanel } from "../components/MembersPanel";
import { TaskBoard } from "../components/TaskBoard";
import { TaskTable } from "../components/TaskTable";
import { TaskTimeline } from "../components/TaskTimeline";
import { TaskDetail } from "../components/TaskDetail";
import { StatsPanel } from "../components/StatsPanel";
import { TaskFormModal } from "../components/TaskFormModal";
import { dangerButton, EmptyState, ErrorBox, inputClass, primaryButton, secondaryButton, Spinner } from "../components/ui";
import { useAuth } from "../context/AuthContext";
import { getErrorMessage } from "../lib/errors";
import { STATUS_LABEL, type Pagination, type Project, type Stats, type Task, type TaskFilters, type TaskStatus } from "../types";

const DEFAULT_FILTERS: TaskFilters = { status: "", priority: "", assigneeId: "", search: "", sortBy: "created_at", order: "desc", page: 1 };

function isOverdue(task: Task): boolean {
  return !!task.dueDate && task.status !== "completada" && task.dueDate < new Date().toISOString().slice(0, 10);
}

export function ProjectDetailPage() {
  const { projectId } = useParams();
  const id = Number(projectId);
  const navigate = useNavigate();
  const { user } = useAuth();

  const [project, setProject] = useState<Project | null>(null);
  const [stats, setStats] = useState<Stats | null>(null);
  const [projectError, setProjectError] = useState("");

  const [filters, setFilters] = useState<TaskFilters>(DEFAULT_FILTERS);
  const [searchText, setSearchText] = useState("");
  const [tasks, setTasks] = useState<Task[]>([]);
  const [pagination, setPagination] = useState<Pagination | null>(null);
  const [tasksLoading, setTasksLoading] = useState(true);
  const [tasksError, setTasksError] = useState("");

  const [editing, setEditing] = useState<Task | "new" | null>(null);
  const [deleting, setDeleting] = useState<Task | null>(null);
  const [deletingProject, setDeletingProject] = useState(false);
  const [editingProject, setEditingProject] = useState(false);
  const [view, setView] = useState<"lista" | "tablero" | "cronograma">("lista");
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState("");

  const loadProject = useCallback(async () => {
    try {
      const [p, s] = await Promise.all([projectsApi.get(id), projectsApi.stats(id)]);
      setProject(p);
      setStats(s);
      setProjectError("");
    } catch (e) {
      setProjectError(getErrorMessage(e));
    }
  }, [id]);

  // Búsqueda con "debounce": esperamos 350 ms después de la última tecla para no llamar al servidor en cada letra.
  useEffect(() => {
    const t = setTimeout(() => setFilters((f) => (f.search === searchText ? f : { ...f, search: searchText, page: 1 })), 350);
    return () => clearTimeout(t);
  }, [searchText]);

  // AbortController cancela la petición anterior si cambian los filtros: evita que una respuesta lenta pise a una nueva.
  const abortRef = useRef<AbortController | null>(null);
  // El tablero necesita ver todas las tareas a la vez (hasta 50, el máximo del backend), no una página de 8.
  const effective = useMemo<TaskFilters>(() => (view !== "lista" ? { ...filters, page: 1, limit: 50 } : filters), [view, filters]);
  const loadTasks = useCallback(async () => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    setTasksLoading(true);
    setTasksError("");
    try {
      const res = await tasksApi.list(id, effective, controller.signal);
      setTasks(res.data);
      setPagination(res.pagination);
      setTasksLoading(false);
    } catch (e) {
      if (controller.signal.aborted) return;
      setTasksError(getErrorMessage(e));
      setTasksLoading(false);
    }
  }, [id, effective]);

  useEffect(() => {
    void loadProject();
  }, [loadProject]);
  useEffect(() => {
    void loadTasks();
    return () => abortRef.current?.abort();
  }, [loadTasks]);

  const refreshAll = () => {
    void loadProject();
    void loadTasks();
  };

  const setFilter = <K extends keyof TaskFilters>(key: K, value: TaskFilters[K]) => setFilters((f) => ({ ...f, [key]: value, page: 1 }));

  async function changeStatus(task: Task, status: TaskStatus) {
    setActionError("");
    try {
      await tasksApi.update(id, task.id, { status });
      refreshAll();
    } catch (e) {
      setActionError(getErrorMessage(e));
    }
  }

  async function confirmDeleteTask() {
    if (!deleting) return;
    setBusy(true);
    try {
      await tasksApi.remove(id, deleting.id);
      setDeleting(null);
      refreshAll();
    } catch (e) {
      setActionError(getErrorMessage(e));
      setDeleting(null);
    } finally {
      setBusy(false);
    }
  }

  async function confirmDeleteProject() {
    setBusy(true);
    try {
      await projectsApi.remove(id);
      navigate("/", { replace: true });
    } catch (e) {
      setActionError(getErrorMessage(e));
      setDeletingProject(false);
      setBusy(false);
    }
  }

  if (!Number.isInteger(id) || id <= 0) return <ErrorBox message="Proyecto inválido" />;
  if (projectError) {
    return (
      <div className="space-y-3">
        <ErrorBox message={projectError} onRetry={loadProject} />
        <Link to="/" className="text-sm text-indigo-600">← Volver a mis proyectos</Link>
      </div>
    );
  }
  if (!project || !stats || !user) return <Spinner />;

  const canDelete = (t: Task) => project.isOwner || t.createdBy.id === user.id;
  const selected = tasks.find((t) => t.id === selectedId) ?? null;

  return (
    <div className="space-y-6">
      <div>
        <Link to="/" className="text-sm text-indigo-600">← Mis proyectos</Link>
        <div className="mt-2 flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold">{project.name}</h1>
            {project.description && <p className="mt-1 text-sm text-slate-500">{project.description}</p>}
          </div>
          <div className="flex gap-2">
            <button onClick={() => setEditing("new")} className={primaryButton}>+ Nueva tarea</button>
            {project.isOwner && <button onClick={() => setEditingProject(true)} className={secondaryButton}>Editar proyecto</button>}
            {project.isOwner && <button onClick={() => setDeletingProject(true)} className={dangerButton}>Eliminar proyecto</button>}
          </div>
        </div>
      </div>

      <StatsPanel stats={stats} />
      {actionError && <ErrorBox message={actionError} />}

      <div role="tablist" aria-label="Vista de tareas" className="flex gap-5 border-b border-sunset-line">
        {(["lista", "tablero", "cronograma"] as const).map((v) => (
          <button key={v} role="tab" aria-selected={view === v} onClick={() => setView(v)} className={`-mb-px border-b-2 px-1 pb-2 text-sm font-semibold capitalize ${view === v ? "border-indigo-600 text-indigo-600" : "border-transparent text-sunset-muted hover:text-sunset-ink"}`}>
            {v}
          </button>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        <section aria-label="Tareas" className="min-w-0 space-y-3">
          <div className="grid grid-cols-2 gap-2 md:grid-cols-5">
            <input value={searchText} onChange={(e) => setSearchText(e.target.value)} placeholder="Buscar..." aria-label="Buscar tareas" className={`${inputClass} col-span-2 md:col-span-2`} />
            <select aria-label="Filtrar por estado" value={filters.status} onChange={(e) => setFilter("status", e.target.value as TaskFilters["status"])} className={inputClass}>
              <option value="">Todos los estados</option>
              {Object.entries(STATUS_LABEL).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
            </select>
            <select aria-label="Filtrar por prioridad" value={filters.priority} onChange={(e) => setFilter("priority", e.target.value as TaskFilters["priority"])} className={inputClass}>
              <option value="">Toda prioridad</option>
              <option value="alta">Alta</option><option value="media">Media</option><option value="baja">Baja</option>
            </select>
            <select aria-label="Filtrar por responsable" value={filters.assigneeId} onChange={(e) => setFilter("assigneeId", e.target.value)} className={inputClass}>
              <option value="">Todos</option>
              <option value="none">Sin asignar</option>
              {project.members.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
            </select>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <label htmlFor="sortBy" className="text-slate-500">Ordenar por</label>
            <select id="sortBy" value={filters.sortBy} onChange={(e) => setFilter("sortBy", e.target.value as TaskFilters["sortBy"])} className={`${inputClass} !w-auto`}>
              <option value="created_at">Creación</option><option value="due_date">Fecha límite</option>
              <option value="priority">Prioridad</option><option value="status">Estado</option><option value="title">Título</option>
            </select>
            <button onClick={() => setFilter("order", filters.order === "asc" ? "desc" : "asc")} className={secondaryButton} aria-label="Cambiar dirección del orden">
              {filters.order === "asc" ? "↑ Ascendente" : "↓ Descendente"}
            </button>
          </div>

          {tasksError && <ErrorBox message={tasksError} onRetry={loadTasks} />}
          {tasksLoading && !tasksError && <Spinner label="Cargando tareas..." />}
          {!tasksLoading && !tasksError && tasks.length === 0 && (
            <EmptyState title={pagination?.total === 0 && !filters.search && !filters.status && !filters.priority && !filters.assigneeId ? "Este proyecto aún no tiene tareas" : "Ninguna tarea coincide con los filtros"}>
              Crea una con “Nueva tarea” o cambia los filtros.
            </EmptyState>
          )}

          {!tasksLoading && !tasksError && tasks.length > 0 && view === "tablero" && (
            <TaskBoard tasks={tasks} selectedId={selectedId} isOverdue={isOverdue} onSelect={(t) => setSelectedId(t.id)} onStatus={changeStatus} />
          )}

          {!tasksLoading && !tasksError && tasks.length > 0 && view === "lista" && (
            <TaskTable tasks={tasks} selectedId={selectedId} isOverdue={isOverdue} onSelect={(t) => setSelectedId(t.id)} />
          )}

          {!tasksLoading && !tasksError && tasks.length > 0 && view === "cronograma" && (
            <TaskTimeline tasks={tasks} selectedId={selectedId} onSelect={(t) => setSelectedId(t.id)} />
          )}

          {view === "lista" && pagination && pagination.totalPages > 1 && (
            <nav aria-label="Paginación" className="flex items-center justify-between pt-2 text-sm">
              <button disabled={pagination.page <= 1} onClick={() => setFilters((f) => ({ ...f, page: f.page - 1 }))} className={secondaryButton}>← Anterior</button>
              <span className="text-slate-500">Página {pagination.page} de {pagination.totalPages} ({pagination.total} tareas)</span>
              <button disabled={pagination.page >= pagination.totalPages} onClick={() => setFilters((f) => ({ ...f, page: f.page + 1 }))} className={secondaryButton}>Siguiente →</button>
            </nav>
          )}
        </section>

        <aside className="space-y-4">
          {selected && (
            <TaskDetail
              task={selected}
              overdue={isOverdue(selected)}
              canDelete={canDelete(selected)}
              onClose={() => setSelectedId(null)}
              onEdit={() => setEditing(selected)}
              onDelete={() => setDeleting(selected)}
              onStatus={(st) => changeStatus(selected, st)}
            />
          )}
          <MembersPanel project={project} currentUserId={user.id} onChanged={refreshAll} onLeft={() => navigate("/", { replace: true })} />
        </aside>
      </div>

      {editing && (
        <TaskFormModal
          projectId={id}
          members={project.members}
          task={editing === "new" ? undefined : editing}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null);
            refreshAll();
          }}
        />
      )}
      {editingProject && (
        <ProjectFormModal
          project={project}
          onClose={() => setEditingProject(false)}
          onSaved={() => {
            setEditingProject(false);
            void loadProject();
          }}
        />
      )}
      {deleting && <ConfirmModal title="Eliminar tarea" message={`¿Eliminar “${deleting.title}”? Esta acción no se puede deshacer.`} confirmLabel="Eliminar" busy={busy} onConfirm={confirmDeleteTask} onCancel={() => setDeleting(null)} />}
      {deletingProject && <ConfirmModal title="Eliminar proyecto" message={`Se eliminarán “${project.name}” y todas sus tareas. Esta acción no se puede deshacer.`} confirmLabel="Eliminar proyecto" busy={busy} onConfirm={confirmDeleteProject} onCancel={() => setDeletingProject(false)} />}
    </div>
  );
}
