import { Link } from "react-router-dom";
import { FiFolder, FiEdit2, FiTrash2, FiUsers } from "react-icons/fi";
import type { Project } from "../../types";

interface ProjectCardProps {
  project: Project;
  onEdit?: (project: Project) => void;
  onDelete?: (project: Project) => void;
  isOwner?: boolean;
}

export const ProjectCard = ({
  project,
  onEdit,
  onDelete,
  isOwner = false,
}: ProjectCardProps) => {
  const collaboratorsCount = project.collaborators?.length || 0;

  return (
    <div className="bg-white rounded-xl border border-[#D7D7D6] p-5 hover:border-[#4FAFC3]/30 transition-all duration-200 h-full flex flex-col">
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3 flex-1 min-w-0">
          <div className="p-2.5 bg-[#4FAFC3]/10 rounded-xl flex-shrink-0">
            <FiFolder className="w-5 h-5 text-[#4FAFC3]" />
          </div>
          <div className="flex-1 min-w-0">
            <Link
              to={`/projects/${project.id}`}
              className="text-base font-semibold text-gray-900 hover:text-[#4FAFC3] transition-colors block truncate"
            >
              {project.name}
            </Link>
            {project.description && (
              <p className="text-sm text-gray-500 mt-1 line-clamp-2">
                {project.description}
              </p>
            )}
          </div>
        </div>

        {isOwner && (
          <div className="flex items-center gap-1.5 flex-shrink-0 ml-2">
            <button
              onClick={() => onEdit?.(project)}
              className="p-1.5 text-gray-500 hover:text-[#4FAFC3] hover:bg-[#4FAFC3]/5 rounded-lg transition-colors"
              aria-label="Editar proyecto"
            >
              <FiEdit2 className="w-4 h-4" />
            </button>
            <button
              onClick={() => onDelete?.(project)}
              className="p-1.5 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
              aria-label="Eliminar proyecto"
            >
              <FiTrash2 className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>

      <div className="flex items-center justify-between text-xs text-gray-500 mt-auto pt-4 border-t border-[#D7D7D6]">
        <div className="flex items-center gap-1.5">
          <FiUsers className="w-3.5 h-3.5" />
          <span>{collaboratorsCount} colaborador{collaboratorsCount !== 1 ? "es" : ""}</span>
        </div>
        <span className="text-xs text-gray-400">
          {new Date(project.updatedAt).toLocaleDateString("es-ES", {
            day: "numeric",
            month: "short",
          })}
        </span>
      </div>
    </div>
  );
};

