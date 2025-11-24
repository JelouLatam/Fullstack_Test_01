import { useEffect, useState } from "react";
import { TaskAPI } from "../../api/tasks";
import { ProjectAPI } from "../../api/projects";
import { useParams, Link } from "react-router-dom";
import AssignUser from "../../components/tasks/AssignUser";

export default function TaskList() {
  const { projectId } = useParams();

  const [tasks, setTasks] = useState<any[]>([]);
  const [project, setProject] = useState<any>(null);
  const [collaborators, setCollaborators] = useState<any[]>([]);
  const [filters, setFilters] = useState({
    status: "",
    priority: "",
    q: "",
    sort: "-createdAt",
    assignedTo: "",
  });

  const loadProject = async () => {
    try {
      const res = await ProjectAPI.getById(projectId!);
      const proj = res.data.data;
      setProject(proj);
      setCollaborators(proj.collaborators || []);
    } catch (err) {
      console.error("Error loading project:", err);
    }
  };

  const load = async () => {
    const res = await TaskAPI.getByProject(projectId!, filters);
    setTasks(res.data.data.tasks);
  };

  useEffect(() => {
    loadProject();
  }, [projectId]);

  useEffect(() => {
    load();
  }, [projectId, filters]);

  const update = (key: string, value: string) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  return (
    <div className="max-w-5xl mx-auto p-4">
      <h1 className="text-2xl font-bold mb-6">Project Tasks</h1>

      {/* Advanced Filters */}
      <div className="grid grid-cols-5 gap-3 mb-4">
        <select
          className="border p-2 rounded"
          value={filters.status}
          onChange={(e) => update("status", e.target.value)}
        >
          <option value="">Status</option>
          <option value="todo">To Do</option>
          <option value="in_progress">In Progress</option>
          <option value="completed">Completed</option>
        </select>

        <select
          className="border p-2 rounded"
          value={filters.priority}
          onChange={(e) => update("priority", e.target.value)}
        >
          <option value="">Priority</option>
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
        </select>

        <input
          className="border p-2 rounded"
          placeholder="Search..."
          value={filters.q}
          onChange={(e) => update("q", e.target.value)}
        />

        <select
          className="border p-2 rounded"
          value={filters.sort}
          onChange={(e) => update("sort", e.target.value)}
        >
          <option value="-createdAt">Most Recent</option>
          <option value="createdAt">Oldest</option>
          <option value="priority">Priority Asc</option>
          <option value="-priority">Priority Desc</option>
          <option value="title">Title A-Z</option>
          <option value="-title">Title Z-A</option>
        </select>

        <select
          className="border p-2 rounded"
          value={filters.assignedTo}
          onChange={(e) => update("assignedTo", e.target.value)}
        >
          <option value="">Assigned To</option>
          {collaborators.map((c) => (
            <option key={c._id} value={c._id}>
              {c.name}
            </option>
          ))}
        </select>
      </div>

      {/* Create task */}
      <Link
        to={`/projects/${projectId}/tasks/create`}
        className="bg-blue-600 text-white px-4 py-2 rounded inline-block mb-4"
      >
        + New Task
      </Link>

      {/* Task list */}
      <div className="space-y-4">
        {tasks.length === 0 && <p className="text-gray-600">No tasks.</p>}

        {tasks.map((task) => (
          <div key={task._id} className="border p-3 rounded hover:bg-gray-50">
            <Link
              to={`/projects/${projectId}/tasks/${task._id}`}
              className="block"
            >
              <h2 className="font-bold text-lg">{task.title}</h2>
              <p className="text-sm text-gray-600">{task.description}</p>

              <div className="flex gap-4 mt-2 text-sm">
                <span className="text-blue-600">Status: {task.status}</span>
                <span className="text-red-600">Priority: {task.priority}</span>
              </div>
            </Link>

            {/* Assign User */}
            {project && (
              <div className="mt-3" onClick={(e) => e.stopPropagation()}>
                <label className="text-xs text-gray-600 block mb-1">
                  Assign to:
                </label>
                <AssignUser
                  task={task}
                  collaborators={project.collaborators || []}
                  owner={project.owner}
                  reload={load}
                />
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
