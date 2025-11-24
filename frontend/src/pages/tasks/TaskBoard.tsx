import { useEffect, useState, useCallback } from "react";
import { TaskAPI } from "../../api/tasks";
import { ProjectAPI } from "../../api/projects";
import { useParams, Link } from "react-router-dom";
import AssignUser from "../../components/tasks/AssignUser";

interface Task {
  _id: string;
  title: string;
  description?: string;
  status: "todo" | "in_progress" | "completed";
  priority: "low" | "medium" | "high";
  assignedTo?: {
    _id: string;
    name: string;
    email: string;
  };
}

const columns: Array<{
  key: "todo" | "in_progress" | "completed";
  title: string;
  color: string;
}> = [
  { key: "todo", title: "To Do", color: "bg-blue-100" },
  { key: "in_progress", title: "In Progress", color: "bg-yellow-100" },
  { key: "completed", title: "Completed", color: "bg-green-100" },
];

export default function TaskBoard() {
  const { projectId } = useParams();

  const [tasks, setTasks] = useState<Task[]>([]);
  const [project, setProject] = useState<any>(null);
  const [dragged, setDragged] = useState<Task | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const [tasksRes, projectRes] = await Promise.all([
        TaskAPI.getByProject(projectId!, { limit: 1000, page: 1 }),
        ProjectAPI.getById(projectId!),
      ]);

      const responseData = tasksRes.data.data;

      if (responseData && Array.isArray(responseData.tasks)) {
        setTasks(responseData.tasks);
      } else if (Array.isArray(responseData)) {
        setTasks(responseData);
      } else {
        console.warn("Unexpected data format:", responseData);
        setTasks([]);
      }

      setProject(projectRes.data.data);
    } catch (err) {
      console.error("Error loading tasks:", err);
      const errorMessage =
        err instanceof Error ? err.message : "Error loading tasks";
      setError(errorMessage);
      setTasks([]);
    } finally {
      setLoading(false);
    }
  }, [projectId]);

  useEffect(() => {
    if (projectId) {
      load();
    }
  }, [projectId, load]);

  const onDragStart = (task: Task) => setDragged(task);

  const onDrop = async (newStatus: "todo" | "in_progress" | "completed") => {
    if (!dragged) return;

    const updated: Task = { ...dragged, status: newStatus };
    setTasks((prev) => prev.map((t) => (t._id === dragged._id ? updated : t)));

    try {
      await TaskAPI.update(dragged._id, { status: newStatus });
    } catch (err) {
      console.error("Error updating task:", err);
      load();
    }

    setDragged(null);
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading board...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6">
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
          <p className="font-semibold">Error</p>
          <p>{error}</p>
        </div>
        <Link
          to="/projects"
          className="inline-block mt-4 text-blue-600 hover:underline"
        >
          ← Back to projects
        </Link>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="mb-4 flex justify-between items-center">
        <h1 className="text-2xl font-bold">Task Board</h1>
        <Link
          to={`/projects/${projectId}/tasks`}
          className="text-blue-600 hover:underline"
        >
          View list
        </Link>
      </div>

      {tasks.length === 0 ? (
        <div className="bg-yellow-50 border border-yellow-200 text-yellow-700 px-4 py-3 rounded">
          <p className="font-semibold">No tasks</p>
          <p>
            Create your first task to get started.{" "}
            <Link
              to={`/projects/${projectId}/tasks/create`}
              className="underline font-semibold"
            >
              Create task
            </Link>
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-3 gap-4">
          {columns.map((col) => (
            <div
              key={col.key}
              className={`${col.color} p-4 rounded min-h-[80vh]`}
              onDragOver={(e) => e.preventDefault()}
              onDrop={() => onDrop(col.key)}
            >
              <h2 className="text-xl font-bold mb-4">
                {col.title}
                <span className="ml-2 text-sm font-normal text-gray-600">
                  ({tasks.filter((t) => t.status === col.key).length})
                </span>
              </h2>

              {tasks
                .filter((t) => t.status === col.key)
                .map((task) => (
                  <div
                    key={task._id}
                    draggable
                    onDragStart={() => onDragStart(task)}
                    className="bg-white p-3 rounded shadow mb-3 cursor-move hover:shadow-lg transition"
                  >
                    <h3 className="font-semibold">{task.title}</h3>
                    {task.description && (
                      <p className="text-sm text-gray-600 mt-1">
                        {task.description.slice(0, 60)}
                        {task.description.length > 60 ? "..." : ""}
                      </p>
                    )}

                    {/* Assign User */}
                    {project && (
                      <div className="mt-2">
                        <AssignUser
                          task={task}
                          collaborators={project.collaborators || []}
                          owner={project.owner}
                          reload={load}
                        />
                      </div>
                    )}

                    <div className="mt-2 flex items-center justify-between text-xs">
                      <span
                        className={`px-2 py-1 rounded ${
                          task.priority === "high"
                            ? "bg-red-100 text-red-700"
                            : task.priority === "medium"
                            ? "bg-yellow-100 text-yellow-700"
                            : "bg-green-100 text-green-700"
                        }`}
                      >
                        {task.priority === "high"
                          ? "High"
                          : task.priority === "medium"
                          ? "Medium"
                          : "Low"}
                      </span>
                      {task.assignedTo?.name && (
                        <span className="text-gray-600">
                          {task.assignedTo.name}
                        </span>
                      )}
                    </div>
                    <Link
                      to={`/projects/${projectId}/tasks/${task._id}`}
                      className="text-xs text-blue-600 hover:underline mt-2 block"
                      onClick={(e) => e.stopPropagation()}
                    >
                      View details →
                    </Link>
                  </div>
                ))}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
