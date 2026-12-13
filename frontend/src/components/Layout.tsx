import { useEffect, useState } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import { projectsApi } from "../api/projects";
import { useAuth } from "../context/AuthContext";
import type { Project } from "../types";

const DOTS = ["bg-violet-500", "bg-teal-500", "bg-amber-500", "bg-rose-500", "bg-sky-500"];

export function Avatar({ name, size = 28 }: { name: string; size?: number }) {
  return (
    <span
      className="inline-flex shrink-0 items-center justify-center rounded-full bg-violet-600 font-semibold text-white"
      style={{ width: size, height: size, fontSize: size * 0.42 }}
      aria-hidden="true"
    >
      {name.trim().charAt(0).toUpperCase() || "?"}
    </span>
  );
}

const linkClass = ({ isActive }: { isActive: boolean }) =>
  `flex items-center gap-2 rounded-lg px-3 py-2 text-sm transition ${isActive ? "bg-indigo-50 font-semibold text-indigo-700" : "font-medium text-slate-600 hover:bg-slate-50"}`;

export function Layout() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const [projects, setProjects] = useState<Project[]>([]);

  // La barra lateral lista tus proyectos; se refresca al navegar (así aparece uno recién creado).
  useEffect(() => {
    let alive = true;
    projectsApi
      .list({ limit: 50 })
      .then((r) => alive && setProjects(r.data))
      .catch(() => undefined); // si falla, la barra queda vacía; las páginas muestran su propio error
    return () => {
      alive = false;
    };
  }, [location.pathname]);

  return (
    <div className="min-h-screen md:flex">
      <aside className="hidden w-60 shrink-0 flex-col border-r border-sunset-line bg-white p-4 md:sticky md:top-0 md:flex md:h-screen">
        <Link to="/" className="mb-5 flex items-center gap-2 px-2 text-lg font-bold text-indigo-600">
          <span className="h-6 w-6 rounded-lg bg-gradient-to-br from-orange-400 to-rose-600" aria-hidden="true" />
          ProjectHub
        </Link>
        <nav aria-label="Navegación principal" className="space-y-1">
          <NavLink to="/" end className={linkClass}>Inicio</NavLink>
        </nav>
        <p className="mb-1 mt-5 px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400">Proyectos</p>
        <nav aria-label="Mis proyectos" className="min-h-0 flex-1 space-y-1 overflow-y-auto">
          {projects.map((p, i) => (
            <NavLink key={p.id} to={`/projects/${p.id}`} className={linkClass}>
              <span className={`h-2 w-2 shrink-0 rounded-sm ${DOTS[i % DOTS.length]}`} aria-hidden="true" />
              <span className="truncate">{p.name}</span>
            </NavLink>
          ))}
          {projects.length === 0 && <p className="px-3 text-xs text-slate-400">Aún no hay proyectos</p>}
        </nav>
        <div className="mt-3 flex items-center gap-2 border-t border-sunset-line pt-3 text-sm">
          <Avatar name={user?.name ?? "?"} />
          <span className="min-w-0 flex-1 truncate text-slate-600">{user?.name}</span>
          <button onClick={logout} className="rounded-lg border border-slate-300 px-2.5 py-1 text-xs hover:bg-slate-50">
            Cerrar sesión
          </button>
        </div>
      </aside>

      <div className="min-w-0 flex-1">
        <header className="flex items-center justify-between border-b border-sunset-line bg-white px-4 py-3 md:hidden">
          <Link to="/" className="text-lg font-bold text-indigo-600">ProjectHub</Link>
          <button onClick={logout} className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm hover:bg-slate-50">
            Cerrar sesión
          </button>
        </header>
        <main className="mx-auto max-w-6xl px-4 py-6 md:px-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
