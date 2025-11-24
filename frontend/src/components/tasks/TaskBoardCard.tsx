import { FiCalendar, FiUser, FiFlag, FiEdit2, FiTrash2 } from "react-icons/fi";
import type { Task } from "../../types";
import { format } from "date-fns";
import { es } from "date-fns/locale/es";
import {
  statusColors,
  statusLabels,
  priorityColorsText,
} from "./taskConstants";

interface TaskBoardCardProps {
  task: Task;
  onEdit?: (task: Task) => void;
  onDelete?: (task: Task) => void;
  onView?: (task: Task) => void;
  canEdit?: boolean;
}

export const TaskBoardCard = ({
  task,
  onEdit,
  onDelete,
  onView,
  canEdit = false,
}: TaskBoardCardProps) => {
  const isOverdue =
    task.dueDate &&
    new Date(task.dueDate) < new Date() &&
    task.status !== "completada";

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
    <div
      className="group mb-2 cursor-pointer rounded-lg border border-[#D7D7D6] bg-white p-3 transition-shadow hover:shadow-md"
      onClick={() => onView?.(task)}
    >
      {/* Título */}
      <h3 className="mb-2 line-clamp-2 text-sm font-medium text-gray-900 transition-colors hover:text-[#4FAFC3]">
        {task.title}
      </h3>

      {/* Información adicional */}
      <div className="mb-2 flex flex-wrap items-center gap-2">
        {/* Asignado */}
        {task.assignedTo ? (
          <div className="flex items-center gap-1">
            <div
              className={`h-5 w-5 rounded-full ${getAvatarColor(task.assignedTo.name)} flex flex-shrink-0 items-center justify-center text-xs font-medium text-white`}
            >
              {getInitials(task.assignedTo.name)}
            </div>
          </div>
        ) : (
          <div className="flex h-5 w-5 items-center justify-center rounded-full border-2 border-dashed border-gray-300">
            <FiUser className="h-3 w-3 text-gray-400" />
          </div>
        )}

        {/* Fecha límite */}
        {task.dueDate && (
          <div
            className={`flex items-center gap-1 text-xs ${
              isOverdue ? "font-medium text-red-600" : "text-gray-500"
            }`}
          >
            <FiCalendar className="h-3 w-3" />
            <span>
              {format(new Date(task.dueDate), "dd MMM", { locale: es })}
            </span>
          </div>
        )}

        {/* Prioridad */}
        <div
          className={`flex items-center gap-1 ${priorityColorsText[task.priority]}`}
        >
          <FiFlag className="h-3 w-3" />
        </div>
      </div>

      {/* Estado y acciones */}
      <div className="mt-2 flex items-center justify-between border-t border-[#D7D7D6] pt-2">
        <span
          className={`inline-flex items-center rounded-md px-2 py-0.5 text-xs font-medium ${statusColors[task.status]}`}
        >
          {statusLabels[task.status]}
        </span>
        {canEdit && (
          <div
            className="flex items-center gap-1 opacity-0 transition-opacity group-hover:opacity-100"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => onEdit?.(task)}
              className="rounded p-1 text-gray-400 transition-colors hover:bg-[#4FAFC3]/5 hover:text-[#4FAFC3]"
              aria-label="Editar tarea"
            >
              <FiEdit2 className="h-3 w-3" />
            </button>
            <button
              onClick={() => onDelete?.(task)}
              className="rounded p-1 text-gray-400 transition-colors hover:bg-red-50 hover:text-red-600"
              aria-label="Eliminar tarea"
            >
              <FiTrash2 className="h-3 w-3" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
