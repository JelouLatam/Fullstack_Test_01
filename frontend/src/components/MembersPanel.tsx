import { useState, type FormEvent } from "react";
import { projectsApi } from "../api/projects";
import { getErrorMessage } from "../lib/errors";
import type { Project } from "../types";
import { dangerButton, inputClass, primaryButton } from "./ui";

interface Props {
  project: Project;
  currentUserId: number;
  onChanged: () => void;
  onLeft: () => void;
}

export function MembersPanel({ project, currentUserId, onChanged, onLeft }: Props) {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function add(e: FormEvent) {
    e.preventDefault();
    if (!email.trim()) return;
    setBusy(true);
    setError("");
    try {
      await projectsApi.addMember(project.id, email.trim());
      setEmail("");
      onChanged();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  async function remove(userId: number) {
    setError("");
    try {
      await projectsApi.removeMember(project.id, userId);
      if (userId === currentUserId) onLeft();
      else onChanged();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }

  return (
    <section aria-label="Miembros" className="rounded-xl border border-slate-200 bg-white p-4">
      <h2 className="mb-3 font-semibold">Miembros ({project.members.length})</h2>
      <ul className="space-y-2">
        {project.members.map((m) => (
          <li key={m.id} className="flex items-center justify-between gap-2 text-sm">
            <div className="min-w-0">
              <p className="truncate font-medium">
                {m.name} {m.id === project.ownerId && <span className="ml-1 rounded bg-indigo-100 px-1.5 text-xs text-indigo-700">Dueño</span>}
              </p>
              <p className="truncate text-xs text-slate-500">{m.email}</p>
            </div>
            {m.id !== project.ownerId && (project.isOwner || m.id === currentUserId) && (
              <button onClick={() => remove(m.id)} className={dangerButton}>
                {m.id === currentUserId ? "Salir" : "Quitar"}
              </button>
            )}
          </li>
        ))}
      </ul>
      {project.isOwner && (
        <form onSubmit={add} className="mt-4 flex gap-2">
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="email@colaborador.com" aria-label="Email del colaborador" className={inputClass} />
          <button type="submit" disabled={busy} className={primaryButton}>Agregar</button>
        </form>
      )}
      {error && <p role="alert" className="mt-2 text-sm text-red-600">{error}</p>}
    </section>
  );
}
