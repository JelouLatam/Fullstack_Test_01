import { FiEdit2, FiTrash2, FiCalendar, FiUser } from "react-icons/fi";
import type { Task } from "../../types";
import { format } from "date-fns";
import { es } from "date-fns/locale/es";
import {
  statusColors,
  statusLabels,
  priorityColors,
  priorityLabels,
} from "./taskConstants";

interface TaskCardProps {
  task: Task;
  onEdit?: (task: Task) => void;
  onDelete?: (task: Task) => void;
  onStatusChange?: (task: Task, newStatus: Task["status"]) => void;
  onView?: (task: Task) => void;
  canEdit?: boolean;
}

export const TaskCard = ({
  task,
  onEdit,
  onDelete,
  onStatusChange,
  onView,
  canEdit = false,
}: TaskCardProps) => {
  const isOverdue =
    task.dueDate &&
    new Date(task.dueDate) < new Date() &&
    task.status !== "completada";

  return (
    <div
      className="flex h-full cursor-pointer flex-col rounded-xl border border-[#D7D7D6] bg-white p-5 transition-all duration-200 hover:border-[#4FAFC3]/30"
      onClick={() => onView?.(task)}
    >
      <div className="mb-3 flex items-start justify-between">
        <div className="flex-1">
          <h3 className="mb-1 font-semibold text-gray-900 transition-colors hover:text-[#4FAFC3]">
            {task.title}
          </h3>
          {task.description && (
            <p className="mb-2 line-clamp-2 text-sm text-gray-600">
              {task.description}
            </p>
          )}
        </div>
        {canEdit && (
          <div
            className="ml-2 flex flex-shrink-0 items-center gap-1.5"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => onEdit?.(task)}
              className="rounded-lg p-1.5 text-gray-500 transition-colors hover:bg-[#4FAFC3]/5 hover:text-[#4FAFC3]"
              aria-label="Editar tarea"
            >
              <FiEdit2 className="h-4 w-4" />
            </button>
            <button
              onClick={() => onDelete?.(task)}
              className="rounded-lg p-1.5 text-gray-500 transition-colors hover:bg-red-50 hover:text-red-600"
              aria-label="Eliminar tarea"
            >
              <FiTrash2 className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>

      <div className="mb-3 flex items-center gap-2">
        <span
          className={`inline-flex items-center rounded-md px-2 py-0.5 text-xs font-medium ${statusColors[task.status]}`}
        >
          {statusLabels[task.status]}
        </span>
        <span
          className={`inline-flex items-center rounded-md px-2 py-0.5 text-xs font-medium ${priorityColors[task.priority]}`}
        >
          {priorityLabels[task.priority]}
        </span>
      </div>

      <div className="mt-3 flex items-center justify-between border-t border-[#D7D7D6] pt-3 text-xs text-gray-500">
        <div className="flex items-center gap-3">
          {task.project && (
            <span className="text-xs font-medium text-[#4FAFC3]">
              {task.project.name}
            </span>
          )}
          {task.assignedTo && (
            <div className="flex items-center gap-1">
              <FiUser className="h-3 w-3" />
              <span className="text-xs">{task.assignedTo.name}</span>
            </div>
          )}
        </div>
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
      </div>

      {canEdit && onStatusChange && (
        <div
          className="mt-auto border-t border-[#D7D7D6] pt-3"
          onClick={(e) => e.stopPropagation()}
        >
          <select
            value={task.status}
            onChange={(e) =>
              onStatusChange(task, e.target.value as Task["status"])
            }
            className="input py-2 text-xs"
          >
            <option value="pendiente">Pendiente</option>
            <option value="en_progreso">En Progreso</option>
            <option value="completada">Completada</option>
          </select>
        </div>
      )}
    </div>
  );
};
