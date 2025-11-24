import { useState } from "react";
import { TaskAPI } from "../../api/tasks";
import { useNavigate, useParams } from "react-router-dom";

export default function TaskCreate() {
  const { projectId } = useParams();
  const nav = useNavigate();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState("todo");
  const [priority, setPriority] = useState("medium");
  const [dueDate, setDueDate] = useState("");
  const [assignedEmail, setAssignedEmail] = useState("");

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      await TaskAPI.create({
        title,
        description,
        status,
        priority,
        dueDate,
        project: projectId,
        assignedTo: assignedEmail || undefined,
      });

      nav(`/projects/${projectId}/tasks`);
    } catch (err: any) {
      alert(err.response?.data?.message || err.message);
    }
  };

  return (
    <form onSubmit={submit} className="max-w-lg mx-auto">
      <h1 className="text-2xl font-bold mb-4">Create Task</h1>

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

      {/* Assign by email */}
      <input
        type="email"
        placeholder="Assignee email (optional)"
        className="border p-2 w-full rounded mb-4"
        value={assignedEmail}
        onChange={(e) => setAssignedEmail(e.target.value)}
      />

      <button className="bg-blue-600 text-white px-4 py-2 rounded w-full">
        Create Task
      </button>
    </form>
  );
}
