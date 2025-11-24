import { useEffect, useState } from "react";
import { ProjectAPI } from "../../api/projects";
import { useNavigate, useParams } from "react-router-dom";

export default function ProjectEdit() {
  const { id } = useParams();
  const nav = useNavigate();

  const [project, setProject] = useState<any>(null);

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");

  const [collaboratorEmail, setCollaboratorEmail] = useState("");
  const [loadingCollaborator, setLoadingCollaborator] = useState(false);

  const load = async () => {
    const res = await ProjectAPI.getById(id!);
    const p = res.data.data;

    setProject(p);
    setName(p.name);
    setDescription(p.description);
  };

  useEffect(() => {
    load();
  }, [id]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    await ProjectAPI.update(id!, { name, description });
    nav("/projects");
  };

  /* ---------------------- COLLABORATORS ---------------------- */

  const handleAddCollaborator = async () => {
    if (!collaboratorEmail) return;

    try {
      setLoadingCollaborator(true);
      await ProjectAPI.addCollaborator(id!, collaboratorEmail);
      alert("Contributor added");
      setCollaboratorEmail("");
      load();
    } catch (err: any) {
      alert(err.response?.data?.message || err.message);
    } finally {
      setLoadingCollaborator(false);
    }
  };

  const handleRemoveCollaborator = async (userId: string) => {
    try {
      await ProjectAPI.removeCollaborator(id!, userId);
      alert("Contributor removed");
      load();
    } catch (err: any) {
      alert(err.response?.data?.message || err.message);
    }
  };

  return (
    <div className="max-w-lg mx-auto">
      <form onSubmit={submit}>
        <h1 className="text-2xl font-bold mb-4">Edit Project</h1>

        <input
          className="border p-2 w-full rounded mb-4"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />

        <textarea
          className="border p-2 w-full rounded mb-4"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />

        <button className="bg-green-600 text-white px-4 py-2 rounded w-full">
          Update
        </button>
      </form>

      <div className="mt-10 p-4 border rounded">
        <h2 className="text-xl font-bold mb-4">Colaboradores</h2>

        {/* Add collaborator */}
        <div className="flex gap-2 mb-4">
          <input
            type="email"
            value={collaboratorEmail}
            onChange={(e) => setCollaboratorEmail(e.target.value)}
            placeholder="Email del usuario"
            className="border p-2 rounded w-full"
          />

          <button
            disabled={loadingCollaborator}
            onClick={handleAddCollaborator}
            className="bg-blue-600 text-white px-4 py-2 rounded"
          >
            Añadir
          </button>
        </div>

        {/* List collaborators */}
        {project?.collaborators?.length ? (
          <ul className="space-y-2">
            {project.collaborators.map((c: any) => (
              <li
                key={c._id}
                className="flex items-center justify-between border p-2 rounded"
              >
                <div>
                  <p className="font-semibold">{c.name}</p>
                  <p className="text-sm text-gray-600">{c.email}</p>
                </div>

                <button
                  onClick={() => handleRemoveCollaborator(c._id)}
                  className="bg-red-600 text-white px-3 py-1 rounded"
                >
                  Eliminar
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-gray-600">No hay colaboradores aún.</p>
        )}
      </div>
    </div>
  );
}
