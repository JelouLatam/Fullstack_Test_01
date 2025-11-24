import { FiEdit2, FiTrash2, FiUser, FiCopy } from "react-icons/fi";
import type { Task } from "../../types";
import { statusColorsWithBorder, statusLabels } from "./taskConstants";
import { Tooltip } from "../ui/Tooltip";

interface TaskSimpleRowProps {
  task: Task;
  onEdit?: (task: Task) => void;
  onDelete?: (task: Task) => void;
  onDuplicate?: (task: Task) => void;
  onStatusChange?: (task: Task, newStatus: Task["status"]) => void;
  canEdit?: boolean;
}

export const TaskSimpleRow = ({
  task,
  onEdit,
  onDelete,
  onDuplicate,
  onStatusChange,
  canEdit = false,
}: TaskSimpleRowProps) => {
  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  const getAvatarColor = (name: string) => {
    const colors = [
      "bg-blue-500",
      "bg-green-500",
      "bg-purple-500",
      "bg-pink-500",
      "bg-indigo-500",
      "bg-teal-500",
      "bg-orange-500",
      "bg-red-500",
    ];
    const index = name.charCodeAt(0) % colors.length;
    return colors[index];
  };

  return (
    <div className="group flex items-center gap-4 border-b border-[#D7D7D6] px-4 py-3 transition-colors hover:bg-gray-50">
      {/* Checkbox/Number */}
      <div className="w-6 flex-shrink-0">
        <div className="flex h-4 w-4 items-center justify-center rounded-full border-2 border-gray-300">
          <div className="h-2 w-2 rounded-full bg-gray-400"></div>
        </div>
      </div>

      {/* Name */}
      <div className="min-w-0 flex-1">
        <h3 className="truncate text-sm font-medium text-gray-900">
          {task.title}
        </h3>
      </div>

      {/* Assignee */}
      <div className="w-32 flex-shrink-0">
        {task.assignedTo ? (
          <div className="flex items-center gap-2">
            <div
              className={`h-6 w-6 rounded-full ${getAvatarColor(task.assignedTo.name)} flex flex-shrink-0 items-center justify-center text-xs font-medium text-white`}
            >
              {getInitials(task.assignedTo.name)}
            </div>
            <span className="truncate text-sm text-gray-700">
              {task.assignedTo.name}
            </span>
          </div>
        ) : (
          <div className="flex items-center gap-2 text-gray-400">
            <div className="flex h-6 w-6 items-center justify-center rounded-full border-2 border-dashed border-gray-300">
              <FiUser className="h-3 w-3" />
            </div>
            <span className="text-xs text-gray-400">Sin asignar</span>
          </div>
        )}
      </div>

      {/* Status */}
      <div className="w-32 flex-shrink-0">
        {canEdit && onStatusChange ? (
          <select
            value={task.status}
            onChange={(e) =>
              onStatusChange(task, e.target.value as Task["status"])
            }
            className={`w-full cursor-pointer rounded border px-2 py-1 text-xs font-medium transition-colors ${statusColorsWithBorder[task.status]}`}
          >
            <option value="pendiente">Pendiente</option>
            <option value="en_progreso">En Progreso</option>
            <option value="completada">Completada</option>
          </select>
        ) : (
          <span
            className={`inline-flex items-center rounded border px-2 py-1 text-xs font-medium ${statusColorsWithBorder[task.status]}`}
          >
            {statusLabels[task.status]}
          </span>
        )}
      </div>

      {/* Actions */}
      <div className="flex w-20 flex-shrink-0 items-center gap-1">
        {canEdit && (
          <div className="flex items-center gap-1 opacity-0 transition-opacity group-hover:opacity-100">
            {onDuplicate && (
              <Tooltip content="Duplicar tarea" position="top">
                <button
                  onClick={() => onDuplicate(task)}
                  className="rounded p-1.5 text-gray-400 transition-colors hover:bg-blue-50 hover:text-blue-600"
                  aria-label="Duplicar tarea"
                >
                  <FiCopy className="h-4 w-4" />
                </button>
              </Tooltip>
            )}
            <Tooltip content="Editar tarea" position="top">
              <button
                onClick={() => onEdit?.(task)}
                className="rounded p-1.5 text-gray-400 transition-colors hover:bg-[#4FAFC3]/5 hover:text-[#4FAFC3]"
                aria-label="Editar tarea"
              >
                <FiEdit2 className="h-4 w-4" />
              </button>
            </Tooltip>
            <Tooltip content="Eliminar tarea" position="top">
              <button
                onClick={() => onDelete?.(task)}
                className="rounded p-1.5 text-gray-400 transition-colors hover:bg-red-50 hover:text-red-600"
                aria-label="Eliminar tarea"
              >
                <FiTrash2 className="h-4 w-4" />
              </button>
            </Tooltip>
          </div>
        )}
      </div>
    </div>
  );
};
