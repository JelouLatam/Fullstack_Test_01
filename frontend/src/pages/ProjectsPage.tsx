import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { projectsApi } from "../api/projects";
import { ProjectFormModal } from "../components/ProjectFormModal";
import { DashboardPanel } from "../components/DashboardPanel";
import { EmptyState, ErrorBox, inputClass, primaryButton, secondaryButton, Spinner } from "../components/ui";
import { useAuth } from "../context/AuthContext";
import { getErrorMessage } from "../lib/errors";
import type { Dashboard, Pagination, Project } from "../types";

export function ProjectsPage() {
  const { user } = useAuth();
  const [projects, setProjects] = useState<Project[] | null>(null);
  const [pagination, setPagination] = useState<Pagination | null>(null);
  const [dashboard, setDashboard] = useState<Dashboard | null>(null);
  const [error, setError] = useState("");
  const [showNew, setShowNew] = useState(false);
  const [searchText, setSearchText] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  // Debounce: esperamos a que el usuario deje de escribir antes de consultar al servidor.
  useEffect(() => {
    const t = setTimeout(() => {
      setSearch((prev) => {
        if (prev !== searchText) setPage(1);
        return searchText;
      });
    }, 350);
    return () => clearTimeout(t);
  }, [searchText]);

  const abortRef = useRef<AbortController | null>(null);
  const load = useCallback(async () => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    setError("");
    try {
      const [list, dash] = await Promise.all([projectsApi.list({ search, page }, controller.signal), projectsApi.dashboard()]);
      setProjects(list.data);
      setPagination(list.pagination);
      setDashboard(dash);
    } catch (e) {
      if (!controller.signal.aborted) setError(getErrorMessage(e));
    }
  }, [search, page]);

  useEffect(() => {
    void load();
    return () => abortRef.current?.abort();
  }, [load]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Hola, {user?.name.split(" ")[0]}</h1>
          <p className="text-sm text-slate-500">Resumen de todos tus proyectos</p>
        </div>
        <button onClick={() => setShowNew(true)} className={primaryButton}>+ Nuevo proyecto</button>
      </div>

      <input value={searchText} onChange={(e) => setSearchText(e.target.value)} placeholder="Buscar proyectos por nombre..." aria-label="Buscar proyectos" className={`${inputClass} max-w-sm`} />

      {error && <ErrorBox message={error} onRetry={load} />}
      {!error && !projects && <Spinner />}

      {dashboard && dashboard.tasks.total > 0 && <DashboardPanel dashboard={dashboard} />}

      {projects && projects.length === 0 && !search && (
        <EmptyState title="Aún no tienes proyectos">Crea el primero con el botón “Nuevo proyecto”.</EmptyState>
      )}
      {projects && projects.length === 0 && search && <EmptyState title="Ningún proyecto coincide con la búsqueda" />}
      {projects && projects.length > 0 && (
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {projects.map((p) => (
            <li key={p.id}>
              <Link to={`/projects/${p.id}`} className="block h-full rounded-2xl border border-sunset-line bg-white p-4 shadow-sm transition hover:border-indigo-300 hover:shadow-md">
                <div className="flex items-start justify-between gap-2">
                  <h2 className="font-semibold">{p.name}</h2>
                  {p.isOwner && <span className="rounded-full bg-indigo-100 px-2 py-0.5 text-xs text-indigo-700">Dueño</span>}
                </div>
                <p className="mt-1 line-clamp-2 text-sm text-slate-500">{p.description || "Sin descripción"}</p>
                <p className="mt-3 text-xs text-slate-500">{p.taskCount} tareas · {p.members.length} miembros</p>
              </Link>
            </li>
          ))}
        </ul>
      )}

      {pagination && pagination.totalPages > 1 && (
        <nav aria-label="Paginación" className="flex items-center justify-between text-sm">
          <button disabled={pagination.page <= 1} onClick={() => setPage((p) => p - 1)} className={secondaryButton}>← Anterior</button>
          <span className="text-slate-500">Página {pagination.page} de {pagination.totalPages}</span>
          <button disabled={pagination.page >= pagination.totalPages} onClick={() => setPage((p) => p + 1)} className={secondaryButton}>Siguiente →</button>
        </nav>
      )}

      {showNew && (
        <ProjectFormModal
          onClose={() => setShowNew(false)}
          onSaved={() => {
            setShowNew(false);
            void load();
          }}
        />
      )}
    </div>
  );
}
