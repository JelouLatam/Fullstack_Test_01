import { FiEdit2, FiTrash2, FiCalendar, FiUser, FiFlag } from "react-icons/fi";
import type { Task } from "../../types";
import { format } from "date-fns";
import { es } from "date-fns/locale/es";
import { statusColorsWithBorder, statusLabels, priorityColorsText, priorityLabels } from "./taskConstants";

interface TaskListRowProps {
  task: Task;
  onEdit?: (task: Task) => void;
  onDelete?: (task: Task) => void;
  onStatusChange?: (task: Task, newStatus: Task["status"]) => void;
  onView?: (task: Task) => void;
  canEdit?: boolean;
}

export const TaskListRow = ({
  task,
  onEdit,
  onDelete,
  onStatusChange,
  onView,
  canEdit = false,
}: TaskListRowProps) => {
  const isOverdue =
    task.dueDate && new Date(task.dueDate) < new Date() && task.status !== "completada";

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <div className="bg-white border-b border-[#D7D7D6] hover:bg-gray-50 transition-colors cursor-pointer" onClick={() => onView?.(task)}>
      <div className="grid grid-cols-12 gap-4 items-center px-4 py-3">
        {/* Name Column */}
        <div className="col-span-4 flex items-center gap-3">
          <div className="flex-1 min-w-0">
            <h3 className="font-medium text-gray-900 truncate hover:text-[#4FAFC3] transition-colors">{task.title}</h3>
            {task.description && (
              <p className="text-xs text-gray-500 truncate mt-0.5">{task.description}</p>
            )}
          </div>
          {canEdit && (
            <div className="flex items-center gap-1 flex-shrink-0" onClick={(e) => e.stopPropagation()}>
              <button
                onClick={() => onEdit?.(task)}
                className="p-1.5 text-gray-400 hover:text-[#4FAFC3] hover:bg-[#4FAFC3]/5 rounded transition-colors"
                aria-label="Editar tarea"
              >
                <FiEdit2 className="w-4 h-4" />
              </button>
              <button
                onClick={() => onDelete?.(task)}
                className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded transition-colors"
                aria-label="Eliminar tarea"
              >
                <FiTrash2 className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>

        {/* Status Column */}
        <div className="col-span-2" onClick={(e) => e.stopPropagation()}>
          {canEdit && onStatusChange ? (
            <select
              value={task.status}
              onChange={(e) => onStatusChange(task, e.target.value as Task["status"])}
              className={`text-xs px-2 py-1 rounded border font-medium cursor-pointer transition-colors ${statusColorsWithBorder[task.status]}`}
            >
              <option value="pendiente">Pendiente</option>
              <option value="en_progreso">En Progreso</option>
              <option value="completada">Completada</option>
            </select>
          ) : (
            <span
              className={`inline-flex items-center px-2 py-1 rounded border text-xs font-medium ${statusColorsWithBorder[task.status]}`}
            >
              {statusLabels[task.status]}
            </span>
          )}
        </div>

        {/* Assignee Column */}
        <div className="col-span-2">
          {task.assignedTo ? (
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-full bg-[#4FAFC3] text-white text-xs font-medium flex items-center justify-center flex-shrink-0">
                {getInitials(task.assignedTo.name)}
              </div>
              <span className="text-sm text-gray-700 truncate">{task.assignedTo.name}</span>
            </div>
          ) : (
            <div className="flex items-center gap-2 text-gray-400">
              <div className="w-6 h-6 rounded-full border-2 border-dashed border-gray-300 flex items-center justify-center">
                <FiUser className="w-3 h-3" />
              </div>
              <span className="text-xs text-gray-400">Sin asignar</span>
            </div>
          )}
        </div>

        {/* Priority Column */}
        <div className="col-span-2">
          <div className="flex items-center gap-1.5">
            <FiFlag className={`w-4 h-4 ${priorityColorsText[task.priority]}`} />
            <span className={`text-sm font-medium ${priorityColorsText[task.priority]}`}>
              {priorityLabels[task.priority]}
            </span>
          </div>
        </div>

        {/* Project & Due Date Column */}
        <div className="col-span-2 flex items-center justify-between gap-4">
          <div className="flex-1 min-w-0">
            {task.project && (
              <span className="text-xs font-medium text-[#4FAFC3] truncate block">
                {task.project.name}
              </span>
            )}
          </div>
          {task.dueDate && (
            <div
              className={`flex items-center gap-1 text-xs flex-shrink-0 ${
                isOverdue ? "text-red-600 font-medium" : "text-gray-500"
              }`}
            >
              <FiCalendar className="w-3 h-3" />
              <span>{format(new Date(task.dueDate), "dd MMM", { locale: es })}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

