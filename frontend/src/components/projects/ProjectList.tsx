// frontend/src/components/projects/ProjectList.tsx - VERSIÓN FINAL CON COLABORADORES
import React, { useState } from 'react';
import { Project } from '../../types';
import { projectService } from '../../services/projectService';
import EditProjectForm from './EditProjectForm';
import ProjectCollaborators from './ProjectCollaborators';

interface ProjectListProps {
  projects: Project[];
  onProjectUpdate: () => void;
}

const ProjectList: React.FC<ProjectListProps> = ({ projects, onProjectUpdate }) => {
  const [loading, setLoading] = useState<string | null>(null);
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [viewDetailsProject, setViewDetailsProject] = useState<Project | null>(null);
  const [managingCollaboratorsProject, setManagingCollaboratorsProject] = useState<Project | null>(null);

  const handleDelete = async (projectId: string) => {
    if (!window.confirm('¿Estás seguro de que quieres eliminar este proyecto? Esta acción no se puede deshacer.')) {
      return;
    }

    setLoading(projectId);
    try {
      await projectService.deleteProject(projectId);
      onProjectUpdate();
    } catch (error) {
      console.error('Error deleting project:', error);
      alert('Error al eliminar el proyecto');
    } finally {
      setLoading(null);
    }
  };

  const handleEdit = (project: Project) => {
    setEditingProject(project);
  };

  const handleViewDetails = (project: Project) => {
    setViewDetailsProject(project);
  };

  const handleManageCollaborators = (project: Project) => {
    setManagingCollaboratorsProject(project);
  };

  const handleProjectUpdated = () => {
    setEditingProject(null);
    onProjectUpdate();
  };

  const getTaskCountByStatus = (project: Project) => {
    if (!project.tasks) return { pending: 0, inProgress: 0, completed: 0 };
    
    return {
      pending: project.tasks.filter(task => task.status === 'pending').length,
      inProgress: project.tasks.filter(task => task.status === 'in-progress').length,
      completed: project.tasks.filter(task => task.status === 'completed').length
    };
  };

  // Si estamos editando, mostrar el formulario de edición
  if (editingProject) {
    return (
      <div className="mb-6">
        <EditProjectForm
          project={editingProject}
          onProjectUpdated={handleProjectUpdated}
          onCancel={() => setEditingProject(null)}
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {projects.map(project => {
        const taskStats = getTaskCountByStatus(project);
        const totalTasks = taskStats.pending + taskStats.inProgress + taskStats.completed;
        
        return (
          <div key={project.id} className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow border border-gray-100">
            {/* Header con acciones */}
            <div className="flex justify-between items-start mb-4">
              <div className="flex-1">
                <h3 className="text-xl font-semibold text-gray-900 mb-2">{project.name}</h3>
                <p className="text-gray-600">
                  {project.description || 'Sin descripción'}
                </p>
              </div>
              
              <div className="flex space-x-1 ml-4">
                <button
                  onClick={() => handleViewDetails(project)}
                  className="text-indigo-600 hover:text-indigo-800 p-2 rounded-md hover:bg-indigo-50 transition-colors"
                  title="Ver detalles"
                >
                  👁️
                </button>
                <button
                  onClick={() => handleManageCollaborators(project)}
                  className="text-green-600 hover:text-green-800 p-2 rounded-md hover:bg-green-50 transition-colors"
                  title="Gestionar colaboradores"
                >
                  👥
                </button>
                <button
                  onClick={() => handleEdit(project)}
                  className="text-blue-600 hover:text-blue-800 p-2 rounded-md hover:bg-blue-50 transition-colors"
                  title="Editar proyecto"
                >
                  ✏️
                </button>
                <button
                  onClick={() => handleDelete(project.id)}
                  disabled={loading === project.id}
                  className="text-red-600 hover:text-red-800 p-2 rounded-md hover:bg-red-50 transition-colors disabled:opacity-50"
                  title="Eliminar proyecto"
                >
                  {loading === project.id ? '⏳' : '🗑️'}
                </button>
              </div>
            </div>
            
            {/* Estadísticas del proyecto */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4 p-4 bg-gray-50 rounded-lg">
              <div className="text-center">
                <div className="text-2xl font-bold text-indigo-600">{totalTasks}</div>
                <div className="text-xs text-gray-500">Total Tareas</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-yellow-600">{taskStats.pending}</div>
                <div className="text-xs text-gray-500">Pendientes</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-blue-600">{taskStats.inProgress}</div>
                <div className="text-xs text-gray-500">En Progreso</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-green-600">{taskStats.completed}</div>
                <div className="text-xs text-gray-500">Completadas</div>
              </div>
            </div>
            
            {/* Información del proyecto */}
            <div className="flex flex-wrap justify-between items-center text-sm text-gray-500 border-t border-gray-200 pt-4">
              <div className="flex items-center space-x-4">
                <span className="flex items-center space-x-1">
                  <span>👤</span>
                  <span>Creado por: {project.owner.name}</span>
                </span>
                <span className="flex items-center space-x-1">
                  <span>👥</span>
                  <span>{project.collaborators.length + 1} miembros</span>
                </span>
              </div>
              
              <div className="flex items-center space-x-4">
                <span>
                  Creado: {new Date(project.createdAt).toLocaleDateString('es-ES', {
                    day: '2-digit',
                    month: '2-digit',
                    year: 'numeric'
                  })}
                </span>
              </div>
            </div>

            {/* Colaboradores (vista rápida) */}
            {project.collaborators.length > 0 && (
              <div className="mt-4 pt-4 border-t border-gray-200">
                <div className="flex justify-between items-center mb-2">
                  <h4 className="text-sm font-medium text-gray-700">Colaboradores:</h4>
                  <button
                    onClick={() => handleManageCollaborators(project)}
                    className="text-xs text-green-600 hover:text-green-800 font-medium"
                  >
                    Gestionar ›
                  </button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {project.collaborators.slice(0, 3).map(collaborator => (
                    <span 
                      key={collaborator.id}
                      className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-green-100 text-green-800"
                      title={collaborator.email}
                    >
                      {collaborator.name}
                    </span>
                  ))}
                  {project.collaborators.length > 3 && (
                    <span className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-gray-100 text-gray-600">
                      +{project.collaborators.length - 3} más
                    </span>
                  )}
                </div>
              </div>
            )}
          </div>
        );
      })}

      {/* Modal de detalles del proyecto */}
      {viewDetailsProject && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-start mb-4">
                <h2 className="text-2xl font-bold text-gray-900">{viewDetailsProject.name}</h2>
                <button
                  onClick={() => setViewDetailsProject(null)}
                  className="text-gray-400 hover:text-gray-600 text-2xl"
                >
                  ×
                </button>
              </div>
              
              <div className="space-y-4">
                <div>
                  <h3 className="text-lg font-medium text-gray-900 mb-2">Descripción</h3>
                  <p className="text-gray-600 bg-gray-50 p-4 rounded-lg">
                    {viewDetailsProject.description || 'No hay descripción disponible.'}
                  </p>
                </div>
                
                <div>
                  <h3 className="text-lg font-medium text-gray-900 mb-2">Propietario</h3>
                  <p className="text-gray-600">{viewDetailsProject.owner.name} ({viewDetailsProject.owner.email})</p>
                </div>
                
                <div>
                  <h3 className="text-lg font-medium text-gray-900 mb-2">Colaboradores</h3>
                  {viewDetailsProject.collaborators.length > 0 ? (
                    <div className="space-y-2">
                      {viewDetailsProject.collaborators.map(collaborator => (
                        <div key={collaborator.id} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                          <div>
                            <span className="font-medium">{collaborator.name}</span>
                            <span className="text-gray-500 ml-2">({collaborator.email})</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-gray-500">No hay colaboradores en este proyecto.</p>
                  )}
                </div>
                
                <div>
                  <h3 className="text-lg font-medium text-gray-900 mb-2">Tareas</h3>
                  {viewDetailsProject.tasks && viewDetailsProject.tasks.length > 0 ? (
                    <div className="space-y-2">
                      {viewDetailsProject.tasks.map(task => (
                        <div key={task.id} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                          <div>
                            <span className="font-medium">{task.title}</span>
                            <span className={`ml-2 px-2 py-1 rounded-full text-xs ${
                              task.status === 'completed' ? 'bg-green-100 text-green-800' :
                              task.status === 'in-progress' ? 'bg-blue-100 text-blue-800' :
                              'bg-yellow-100 text-yellow-800'
                            }`}>
                              {task.status === 'completed' ? 'Completada' :
                               task.status === 'in-progress' ? 'En Progreso' : 'Pendiente'}
                            </span>
                          </div>
                          <span className={`px-2 py-1 rounded-full text-xs ${
                            task.priority === 'high' ? 'bg-red-100 text-red-800' :
                            task.priority === 'medium' ? 'bg-orange-100 text-orange-800' :
                            'bg-gray-100 text-gray-800'
                          }`}>
                            {task.priority === 'high' ? 'Alta' :
                             task.priority === 'medium' ? 'Media' : 'Baja'}
                          </span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-gray-500">No hay tareas en este proyecto.</p>
                  )}
                </div>
              </div>
              
              <div className="flex justify-end space-x-3 mt-6 pt-4 border-t border-gray-200">
                <button
                  onClick={() => setViewDetailsProject(null)}
                  className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50"
                >
                  Cerrar
                </button>
                <button
                  onClick={() => {
                    setViewDetailsProject(null);
                    handleManageCollaborators(viewDetailsProject);
                  }}
                  className="px-4 py-2 bg-green-600 text-white rounded-md text-sm font-medium hover:bg-green-700"
                >
                  Gestionar Colaboradores
                </button>
                <button
                  onClick={() => {
                    setViewDetailsProject(null);
                    handleEdit(viewDetailsProject);
                  }}
                  className="px-4 py-2 bg-indigo-600 text-white rounded-md text-sm font-medium hover:bg-indigo-700"
                >
                  Editar Proyecto
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal de gestión de colaboradores */}
      {managingCollaboratorsProject && (
        <ProjectCollaborators
          project={managingCollaboratorsProject}
          onCollaboratorsUpdated={onProjectUpdate}
          onClose={() => setManagingCollaboratorsProject(null)}
        />
      )}
    </div>
  );
};

export default ProjectList;