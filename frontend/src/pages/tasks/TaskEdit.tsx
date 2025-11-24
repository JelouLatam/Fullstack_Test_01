import { useEffect, useState } from "react";
import { TaskAPI } from "../../api/tasks";
import { ProjectAPI } from "../../api/projects";
import { useNavigate, useParams } from "react-router-dom";
import AssignUser from "../../components/tasks/AssignUser";

export default function TaskEdit() {
  const { taskId } = useParams();
  const nav = useNavigate();

  const [task, setTask] = useState<any>(null);
  const [project, setProject] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState("todo");
  const [priority, setPriority] = useState("medium");
  const [dueDate, setDueDate] = useState("");
  const [assignedEmail, setAssignedEmail] = useState("");

  const load = async () => {
    try {
      setLoading(true);
      const res = await TaskAPI.getById(taskId!);

      const t = res.data.data;
      setTask(t);

      setTitle(t.title);
      setDescription(t.description || "");
      setStatus(t.status);
      setPriority(t.priority);
      setDueDate(t.dueDate ? t.dueDate.split("T")[0] : "");
      setAssignedEmail(t.assignedTo?.email || "");

      // Load project
      if (t.project) {
        const projectRes = await ProjectAPI.getById(t.project);
        setProject(projectRes.data.data);
      }
    } catch (err: any) {
      console.error("Error loading task:", err);
      setError(err.response?.data?.message || err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (taskId) {
      load();
    }
  }, [taskId]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      await TaskAPI.update(taskId!, {
        title,
        description,
        status,
        priority,
        dueDate,
        assignedTo: assignedEmail || undefined,
      });

      alert("Task updated");
      nav(`/projects/${task.project}/tasks`);
    } catch (err: any) {
      alert(err.response?.data?.message || err.message);
    }
  };

  const handleDelete = async () => {
    if (!confirm("Delete this task?")) return;

    try {
      await TaskAPI.delete(taskId!);
      nav(`/projects/${task.project}/tasks`);
    } catch (err: any) {
      alert(err.response?.data?.message || err.message);
    }
  };

  if (loading) return <p className="text-center mt-10">Loading...</p>;
  if (error)
    return <p className="text-center mt-10 text-red-600">Error: {error}</p>;
  if (!task) return <p className="text-center mt-10">Task not found</p>;

  return (
    <div className="max-w-lg mx-auto">
      <form onSubmit={submit}>
        <h1 className="text-2xl font-bold mb-4">Edit Task</h1>

        <input
          type="text"
          placeholder="Title"
          className="border p-2 w-full rounded mb-4"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />

        <textarea
          placeholder="Description"
          className="border p-2 w-full rounded mb-4"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />

        {/* Status */}
        <select
          className="border p-2 w-full rounded mb-4"
          value={status}
          onChange={(e) => setStatus(e.target.value)}
        >
          <option value="todo">To Do</option>
          <option value="in_progress">In Progress</option>
          <option value="completed">Completed</option>
        </select>

        {/* Priority */}
        <select
          className="border p-2 w-full rounded mb-4"
          value={priority}
          onChange={(e) => setPriority(e.target.value)}
        >
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
        </select>

        {/* Due Date */}
        <input
          type="date"
          className="border p-2 w-full rounded mb-4"
          value={dueDate}
          onChange={(e) => setDueDate(e.target.value)}
        />

        {/* Assignee */}
        {project ? (
          <div className="mb-4">
            <label className="block text-sm font-medium mb-2">Assign to:</label>
            <AssignUser
              task={task}
              collaborators={project.collaborators || []}
              owner={project.owner}
              reload={load}
            />
          </div>
        ) : (
          <input
            type="email"
            placeholder="Assignee email (optional)"
            className="border p-2 w-full rounded mb-4"
            value={assignedEmail}
            onChange={(e) => setAssignedEmail(e.target.value)}
          />
        )}

        <button className="bg-blue-600 text-white px-4 py-2 rounded w-full mb-4">
          Save Changes
        </button>
      </form>

      {/* Delete button */}
      <button
        onClick={handleDelete}
        className="bg-red-600 text-white px-4 py-2 rounded w-full"
      >
        Delete Task
      </button>
    </div>
  );
}
