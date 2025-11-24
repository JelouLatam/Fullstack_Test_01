import { TaskAPI } from "../../api/tasks";

interface AssignUserProps {
  task: any;
  collaborators: any[];
  owner?: any;
  reload: () => void;
}

export default function AssignUser({
  task,
  collaborators,
  owner,
  reload,
}: AssignUserProps) {
  const assign = async (e: React.ChangeEvent<HTMLSelectElement>) => {
    const userId = e.target.value;
    if (!userId) return;

    try {
      await TaskAPI.assign(task._id, userId);
      reload();
    } catch (err) {
      console.error("Error assigning task:", err);
    }
  };

  const currentAssignedId =
    typeof task.assignedTo === "object"
      ? task.assignedTo?._id
      : task.assignedTo;

  return (
    <select
      value={currentAssignedId || ""}
      onChange={assign}
      className="border p-1 rounded text-sm w-full"
    >
      <option value="">Unassigned</option>

      {owner && <option value={owner._id}>{owner.name} (Owner)</option>}

      {collaborators.map((u) => (
        <option key={u._id} value={u._id}>
          {u.name}
        </option>
      ))}
    </select>
  );
}
