import { useEffect, useState } from "react";
import { ProjectAPI } from "../../api/projects";
import { Link } from "react-router-dom";

export default function ProjectList() {
  const [projects, setProjects] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  const loadProjects = async () => {
    setLoading(true);
    try {
      const res = await ProjectAPI.getAll({ search });
      setProjects(res.data.data.projects);
    } catch (err) {
      console.error(err);
    }
    setLoading(false);
  };

  useEffect(() => {
    loadProjects();
  }, []);

  return (
    <div>
      <div className="flex justify-between mb-6">
        <h1 className="text-2xl font-bold">Projects</h1>
        <Link
          to="/projects/create"
          className="bg-blue-600 text-white px-4 py-2 rounded"
        >
          New Project
        </Link>
      </div>

      <div className="mb-4">
        <input
          className="border p-2 w-full rounded"
          placeholder="Search project..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && loadProjects()}
        />
      </div>

      {loading ? (
        <p>Loading...</p>
      ) : projects.length === 0 ? (
        <p>No projects found.</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {projects.map((project: any) => (
            <Link
              key={project._id}
              to={`/projects/${project._id}`}
              className="border p-4 rounded shadow hover:bg-gray-100"
            >
              <h2 className="text-xl font-semibold">{project.name}</h2>
              <p className="text-gray-500">{project.description}</p>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
