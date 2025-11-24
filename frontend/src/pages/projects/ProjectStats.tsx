import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { ProjectAPI } from "../../api/projects";

export default function ProjectStats() {
  const { id } = useParams();
  const [stats, setStats] = useState<any>(null);

  const load = async () => {
    const res = await ProjectAPI.getStats(id!);
    setStats(res.data.data);
  };

  useEffect(() => {
    load();
  }, [id]);

  if (!stats) return <p className="text-center mt-10">Loading statistics...</p>;

  const { byStatus, byPriority } = stats;

  return (
    <div className="max-w-3xl mx-auto p-6 space-y-6">
      <h1 className="text-3xl font-bold">Project Statistics</h1>

      {/* PROGRESS */}
      <div className="p-4 bg-white rounded shadow">
        <p className="font-bold mb-2">Overall Progress</p>
        <div className="w-full bg-gray-200 rounded h-4">
          <div
            className="bg-green-500 h-4 rounded"
            style={{ width: `${stats.progressPercent}%` }}
          ></div>
        </div>
        <p className="mt-2 text-sm">{stats.progressPercent}% completed</p>
      </div>

      {/* BY STATUS */}
      <div className="p-4 bg-white rounded shadow">
        <p className="font-bold mb-4">Tasks by Status</p>
        <ul>
          <li>To Do: {byStatus.todo}</li>
          <li>In Progress: {byStatus.in_progress}</li>
          <li>Completed: {byStatus.completed}</li>
        </ul>
      </div>

      {/* BY PRIORITY */}
      <div className="p-4 bg-white rounded shadow">
        <p className="font-bold mb-4">Tasks by Priority</p>
        <ul>
          <li>Low: {byPriority.low}</li>
          <li>Medium: {byPriority.medium}</li>
          <li>High: {byPriority.high}</li>
        </ul>
      </div>

      {/* TOP ASSIGNEE */}
      {stats.topAssignee && (
        <div className="p-4 bg-white rounded shadow">
          <p className="font-bold mb-4">User with most assigned tasks</p>
          <p>
            {stats.topAssignee.user.email} ({stats.topAssignee.count} tasks)
          </p>
        </div>
      )}

      {/* DEADLINES */}
      <div className="p-4 bg-white rounded shadow">
        <p className="font-bold mb-4">Upcoming deadlines</p>
        <ul className="text-sm">
          {stats.upcomingDeadlines.map((t: any) => (
            <li key={t._id}>
              {t.title} — {t.dueDate?.slice(0, 10)}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
