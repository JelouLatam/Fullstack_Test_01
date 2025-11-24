import { useState } from "react";
import { ProjectAPI } from "../../api/projects";
import { useNavigate } from "react-router-dom";

export default function ProjectCreate() {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const nav = useNavigate();

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    await ProjectAPI.create({ name, description });
    nav("/projects");
  };

  return (
    <form onSubmit={submit} className="max-w-lg mx-auto">
      <h1 className="text-2xl font-bold mb-4">Create Project</h1>

      <input
        className="border p-2 w-full rounded mb-4"
        placeholder="Project name"
        value={name}
        onChange={(e) => setName(e.target.value)}
      />

      <textarea
        className="border p-2 w-full rounded mb-4"
        placeholder="Description..."
        value={description}
        onChange={(e) => setDescription(e.target.value)}
      />

      <button className="bg-blue-600 text-white px-4 py-2 rounded w-full">
        Create
      </button>
    </form>
  );
}
