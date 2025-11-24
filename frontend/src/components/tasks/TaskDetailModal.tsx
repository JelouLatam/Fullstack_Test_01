import { FiX, FiCalendar, FiUser, FiFlag, FiFolder, FiEdit2, FiTrash2, FiClock } from "react-icons/fi";
import type { Task } from "../../types";
import { format } from "date-fns";
import { es } from "date-fns/locale/es";
import { statusColors, statusLabels, priorityColors, priorityLabels } from "./taskConstants";

interface TaskDetailModalProps {
  task: Task;
  onClose: () => void;
  onEdit?: (task: Task) => void;
  onDelete?: (task: Task) => void;
  canEdit?: boolean;
}

export const TaskDetailModal = ({
  task,
  onClose,
  onEdit,
  onDelete,
  canEdit = false,
}: TaskDetailModalProps) => {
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
    <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#D7D7D6]">
          <h2 className="text-xl font-semibold text-gray-900">Detalles de la Tarea</h2>
          <div className="flex items-center gap-2">
            {canEdit && (
              <>
                <button
                  onClick={() => {
                    onEdit?.(task);
                    onClose();
                  }}
                  className="p-2 text-gray-500 hover:text-[#4FAFC3] hover:bg-[#4FAFC3]/5 rounded-lg transition-colors"
                  aria-label="Editar tarea"
                  title="Editar tarea"
                >
                  <FiEdit2 className="w-5 h-5" />
                </button>
                <button
                  onClick={() => {
                    if (window.confirm(`¿Estás seguro de que deseas eliminar la tarea "${task.title}"?`)) {
                      onDelete?.(task);
                      onClose();
                    }
                  }}
                  className="p-2 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                  aria-label="Eliminar tarea"
                  title="Eliminar tarea"
                >
                  <FiTrash2 className="w-5 h-5" />
                </button>
              </>
            )}
            <button
              onClick={onClose}
              className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
              aria-label="Cerrar"
            >
              <FiX className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto px-6 py-6">
          <div className="space-y-6">
            {/* Título */}
            <div>
              <h3 className="text-2xl font-bold text-gray-900 mb-2">{task.title}</h3>
            </div>

            {/* Estado y Prioridad */}
            <div className="flex items-center gap-3 flex-wrap">
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium text-gray-600">Estado:</span>
                <span
                  className={`inline-flex items-center px-3 py-1 rounded-md text-sm font-medium ${statusColors[task.status]}`}
                >
                  {statusLabels[task.status]}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium text-gray-600">Prioridad:</span>
                <span
                  className={`inline-flex items-center px-3 py-1 rounded-md text-sm font-medium ${priorityColors[task.priority]}`}
                >
                  <FiFlag className="w-4 h-4 mr-1" />
                  {priorityLabels[task.priority]}
                </span>
              </div>
            </div>

            {/* Descripción */}
            {task.description && (
              <div>
                <h4 className="text-sm font-semibold text-gray-700 mb-2">Descripción</h4>
                <div className="bg-gray-50 rounded-lg p-4 border border-[#D7D7D6]">
                  <p className="text-sm text-gray-700 whitespace-pre-wrap leading-relaxed">
                    {task.description}
                  </p>
                </div>
              </div>
            )}

            {/* Información del Proyecto */}
            {task.project && (
              <div>
                <h4 className="text-sm font-semibold text-gray-700 mb-2">Proyecto</h4>
                <div className="flex items-center gap-2 text-[#4FAFC3]">
                  <FiFolder className="w-4 h-4" />
                  <span className="text-sm font-medium">{task.project.name}</span>
                </div>
                {task.project.description && (
                  <p className="text-xs text-gray-500 mt-1 ml-6">{task.project.description}</p>
                )}
              </div>
            )}

            {/* Información de Asignación */}
            <div>
              <h4 className="text-sm font-semibold text-gray-700 mb-2">Asignado a</h4>
              {task.assignedTo ? (
                <div className="flex items-center gap-3">
                  <div
                    className={`w-10 h-10 rounded-full ${getAvatarColor(task.assignedTo.name)} text-white text-sm font-medium flex items-center justify-center flex-shrink-0`}
                  >
                    {getInitials(task.assignedTo.name)}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-900">{task.assignedTo.name}</p>
                    <p className="text-xs text-gray-500">{task.assignedTo.email}</p>
                  </div>
                </div>
              ) : (
                <div className="flex items-center gap-2 text-gray-400">
                  <div className="w-10 h-10 rounded-full border-2 border-dashed border-gray-300 flex items-center justify-center">
                    <FiUser className="w-5 h-5" />
                  </div>
                  <span className="text-sm">Sin asignar</span>
                </div>
              )}
            </div>

            {/* Fechas */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {task.dueDate && (
                <div>
                  <h4 className="text-sm font-semibold text-gray-700 mb-2">Fecha Límite</h4>
                  <div
                    className={`flex items-center gap-2 ${
                      isOverdue ? "text-red-600 font-medium" : "text-gray-700"
                    }`}
                  >
                    <FiCalendar className="w-4 h-4" />
                    <span className="text-sm">
                      {format(new Date(task.dueDate), "EEEE, d 'de' MMMM 'de' yyyy", {
                        locale: es,
                      })}
                    </span>
                    {isOverdue && (
                      <span className="text-xs bg-red-50 text-red-600 px-2 py-0.5 rounded">
                        Vencida
                      </span>
                    )}
                  </div>
                </div>
              )}
              <div>
                <h4 className="text-sm font-semibold text-gray-700 mb-2">Fecha de Creación</h4>
                <div className="flex items-center gap-2 text-gray-700">
                  <FiClock className="w-4 h-4" />
                  <span className="text-sm">
                    {format(new Date(task.createdAt), "EEEE, d 'de' MMMM 'de' yyyy", {
                      locale: es,
                    })}
                  </span>
                </div>
              </div>
              {task.updatedAt && task.updatedAt !== task.createdAt && (
                <div>
                  <h4 className="text-sm font-semibold text-gray-700 mb-2">Última Actualización</h4>
                  <div className="flex items-center gap-2 text-gray-700">
                    <FiClock className="w-4 h-4" />
                    <span className="text-sm">
                      {format(new Date(task.updatedAt), "EEEE, d 'de' MMMM 'de' yyyy", {
                        locale: es,
                      })}
                    </span>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-[#D7D7D6] bg-gray-50">
          <div className="flex items-center justify-end gap-3">
            {canEdit && onEdit && (
              <button
                onClick={() => {
                  onEdit(task);
                  onClose();
                }}
                className="btn btn-primary flex items-center gap-2"
              >
                <FiEdit2 className="w-4 h-4" />
                Editar Tarea
              </button>
            )}
            <button onClick={onClose} className="btn btn-outline">
              Cerrar
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

