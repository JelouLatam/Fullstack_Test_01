import { useEffect, useState } from "react";
import api from "../../api/axios";

export default function UserDashboard() {
  const [stats, setStats] = useState<any>(null);

  const load = async () => {
    const res = await api.get("/users/stats");
    setStats(res.data.data);
  };

  useEffect(() => {
    load();
  }, []);

  if (!stats) return <p className="text-center mt-10">Loading dashboard...</p>;

  return (
    <div className="max-w-3xl mx-auto p-6 space-y-6">
      <h1 className="text-3xl font-bold">Dashboard General</h1>

      <div className="grid grid-cols-2 gap-4">
        <div className="bg-white p-4 rounded shadow">
          <p className="font-bold">Total Projects</p>
          <p className="text-3xl">{stats.totalProjects}</p>
        </div>

        <div className="bg-white p-4 rounded shadow">
          <p className="font-bold">My Tasks</p>
          <p className="text-3xl">{stats.totalMyTasks}</p>
        </div>
      </div>

      <div className="bg-white p-4 rounded shadow">
        <p className="font-bold mb-2">My Progress</p>
        <div className="w-full bg-gray-200 rounded h-4">
          <div
            className="bg-green-500 h-4 rounded"
            style={{ width: `${stats.progressPercent}%` }}
          ></div>
        </div>
        <p className="mt-2">{stats.progressPercent}% completed</p>
      </div>

      <div className="bg-white p-4 rounded shadow">
        <p className="font-bold mb-4">My tasks by status</p>
        <ul>
          <li>pending: {stats.tasksByStatus.todo}</li>
          <li>In progress: {stats.tasksByStatus.in_progress}</li>
          <li>completed: {stats.tasksByStatus.completed}</li>
        </ul>
      </div>

      <div className="bg-white p-4 rounded shadow">
        <p className="font-bold mb-4">My tasks by priority</p>
        <ul>
          <li>Low: {stats.tasksByPriority.low}</li>
          <li>Medium: {stats.tasksByPriority.medium}</li>
          <li>High: {stats.tasksByPriority.high}</li>
        </ul>
      </div>
    </div>
  );
}
