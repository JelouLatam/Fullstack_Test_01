// frontend/src/components/dashboard/ProjectStats.tsx
import React from 'react';
import { Project } from '../../types';

interface ProjectStatsProps {
  projects: Project[];
}

const ProjectStats: React.FC<ProjectStatsProps> = ({ projects }) => {
  // Calcular estadísticas
  const stats = {
    totalProjects: projects.length,
    projectsWithTasks: projects.filter(p => p.tasks && p.tasks.length > 0).length,
    projectsWithoutTasks: projects.filter(p => !p.tasks || p.tasks.length === 0).length,
    totalTasks: projects.reduce((sum, project) => sum + (project.tasks?.length || 0), 0),
    tasksByStatus: {
      pending: projects.reduce((sum, project) => sum + (project.tasks?.filter(t => t.status === 'pending').length || 0), 0),
      inProgress: projects.reduce((sum, project) => sum + (project.tasks?.filter(t => t.status === 'in-progress').length || 0), 0),
      completed: projects.reduce((sum, project) => sum + (project.tasks?.filter(t => t.status === 'completed').length || 0), 0)
    },
    tasksByPriority: {
      low: projects.reduce((sum, project) => sum + (project.tasks?.filter(t => t.priority === 'low').length || 0), 0),
      medium: projects.reduce((sum, project) => sum + (project.tasks?.filter(t => t.priority === 'medium').length || 0), 0),
      high: projects.reduce((sum, project) => sum + (project.tasks?.filter(t => t.priority === 'high').length || 0), 0)
    },
    collaboratorsCount: projects.reduce((sum, project) => sum + project.collaborators.length, 0),
    averageTasksPerProject: projects.length > 0 
      ? (projects.reduce((sum, project) => sum + (project.tasks?.length || 0), 0) / projects.length).toFixed(1)
      : '0'
  };

  // Proyectos con más tareas
  const projectsByTaskCount = [...projects]
    .sort((a, b) => (b.tasks?.length || 0) - (a.tasks?.length || 0))
    .slice(0, 5);

  // Proyectos más recientes
  const recentProjects = [...projects]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 5);

  const getCompletionPercentage = (project: Project) => {
    if (!project.tasks || project.tasks.length === 0) return 0;
    const completed = project.tasks.filter(t => t.status === 'completed').length;
    return Math.round((completed / project.tasks.length) * 100);
  };

  return (
    <div className="space-y-6">
      {/* Tarjetas de estadísticas principales */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-lg shadow border border-gray-200">
          <div className="flex items-center">
            <div className="p-2 bg-indigo-100 rounded-lg">
              <span className="text-indigo-600 text-xl">📁</span>
            </div>
            <div className="ml-3">
              <p className="text-sm font-medium text-gray-600">Total Proyectos</p>
              <p className="text-2xl font-bold text-gray-900">{stats.totalProjects}</p>
            </div>
          </div>
        </div>

        <div className="bg-white p-4 rounded-lg shadow border border-gray-200">
          <div className="flex items-center">
            <div className="p-2 bg-green-100 rounded-lg">
              <span className="text-green-600 text-xl">✅</span>
            </div>
            <div className="ml-3">
              <p className="text-sm font-medium text-gray-600">Total Tareas</p>
              <p className="text-2xl font-bold text-gray-900">{stats.totalTasks}</p>
            </div>
          </div>
        </div>

        <div className="bg-white p-4 rounded-lg shadow border border-gray-200">
          <div className="flex items-center">
            <div className="p-2 bg-blue-100 rounded-lg">
              <span className="text-blue-600 text-xl">👥</span>
            </div>
            <div className="ml-3">
              <p className="text-sm font-medium text-gray-600">Colaboradores</p>
              <p className="text-2xl font-bold text-gray-900">{stats.collaboratorsCount}</p>
            </div>
          </div>
        </div>

        <div className="bg-white p-4 rounded-lg shadow border border-gray-200">
          <div className="flex items-center">
            <div className="p-2 bg-purple-100 rounded-lg">
              <span className="text-purple-600 text-xl">📊</span>
            </div>
            <div className="ml-3">
              <p className="text-sm font-medium text-gray-600">Promedio Tareas</p>
              <p className="text-2xl font-bold text-gray-900">{stats.averageTasksPerProject}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Distribución de tareas por estado */}
        <div className="bg-white p-6 rounded-lg shadow border border-gray-200">
          <h3 className="text-lg font-semibold mb-4 text-gray-900">Distribución de Tareas por Estado</h3>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <div className="w-3 h-3 bg-yellow-500 rounded-full mr-2"></div>
                <span className="text-sm font-medium">Pendientes</span>
              </div>
              <div className="flex items-center space-x-2">
                <span className="font-semibold">{stats.tasksByStatus.pending}</span>
                <span className="text-xs text-gray-500">
                  ({stats.totalTasks > 0 ? Math.round((stats.tasksByStatus.pending / stats.totalTasks) * 100) : 0}%)
                </span>
              </div>
            </div>
            
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div 
                className="bg-yellow-500 h-2 rounded-full" 
                style={{ width: `${stats.totalTasks > 0 ? (stats.tasksByStatus.pending / stats.totalTasks) * 100 : 0}%` }}
              ></div>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <div className="w-3 h-3 bg-blue-500 rounded-full mr-2"></div>
                <span className="text-sm font-medium">En Progreso</span>
              </div>
              <div className="flex items-center space-x-2">
                <span className="font-semibold">{stats.tasksByStatus.inProgress}</span>
                <span className="text-xs text-gray-500">
                  ({stats.totalTasks > 0 ? Math.round((stats.tasksByStatus.inProgress / stats.totalTasks) * 100) : 0}%)
                </span>
              </div>
            </div>
            
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div 
                className="bg-blue-500 h-2 rounded-full" 
                style={{ width: `${stats.totalTasks > 0 ? (stats.tasksByStatus.inProgress / stats.totalTasks) * 100 : 0}%` }}
              ></div>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <div className="w-3 h-3 bg-green-500 rounded-full mr-2"></div>
                <span className="text-sm font-medium">Completadas</span>
              </div>
              <div className="flex items-center space-x-2">
                <span className="font-semibold">{stats.tasksByStatus.completed}</span>
                <span className="text-xs text-gray-500">
                  ({stats.totalTasks > 0 ? Math.round((stats.tasksByStatus.completed / stats.totalTasks) * 100) : 0}%)
                </span>
              </div>
            </div>
            
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div 
                className="bg-green-500 h-2 rounded-full" 
                style={{ width: `${stats.totalTasks > 0 ? (stats.tasksByStatus.completed / stats.totalTasks) * 100 : 0}%` }}
              ></div>
            </div>
          </div>
        </div>

        {/* Distribución de tareas por prioridad */}
        <div className="bg-white p-6 rounded-lg shadow border border-gray-200">
          <h3 className="text-lg font-semibold mb-4 text-gray-900">Distribución de Tareas por Prioridad</h3>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <div className="w-3 h-3 bg-red-500 rounded-full mr-2"></div>
                <span className="text-sm font-medium">Alta Prioridad</span>
              </div>
              <div className="flex items-center space-x-2">
                <span className="font-semibold">{stats.tasksByPriority.high}</span>
                <span className="text-xs text-gray-500">
                  ({stats.totalTasks > 0 ? Math.round((stats.tasksByPriority.high / stats.totalTasks) * 100) : 0}%)
                </span>
              </div>
            </div>
            
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div 
                className="bg-red-500 h-2 rounded-full" 
                style={{ width: `${stats.totalTasks > 0 ? (stats.tasksByPriority.high / stats.totalTasks) * 100 : 0}%` }}
              ></div>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <div className="w-3 h-3 bg-orange-500 rounded-full mr-2"></div>
                <span className="text-sm font-medium">Media Prioridad</span>
              </div>
              <div className="flex items-center space-x-2">
                <span className="font-semibold">{stats.tasksByPriority.medium}</span>
                <span className="text-xs text-gray-500">
                  ({stats.totalTasks > 0 ? Math.round((stats.tasksByPriority.medium / stats.totalTasks) * 100) : 0}%)
                </span>
              </div>
            </div>
            
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div 
                className="bg-orange-500 h-2 rounded-full" 
                style={{ width: `${stats.totalTasks > 0 ? (stats.tasksByPriority.medium / stats.totalTasks) * 100 : 0}%` }}
              ></div>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <div className="w-3 h-3 bg-gray-500 rounded-full mr-2"></div>
                <span className="text-sm font-medium">Baja Prioridad</span>
              </div>
              <div className="flex items-center space-x-2">
                <span className="font-semibold">{stats.tasksByPriority.low}</span>
                <span className="text-xs text-gray-500">
                  ({stats.totalTasks > 0 ? Math.round((stats.tasksByPriority.low / stats.totalTasks) * 100) : 0}%)
                </span>
              </div>
            </div>
            
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div 
                className="bg-gray-500 h-2 rounded-full" 
                style={{ width: `${stats.totalTasks > 0 ? (stats.tasksByPriority.low / stats.totalTasks) * 100 : 0}%` }}
              ></div>
            </div>
          </div>
        </div>
      </div>

      {/* Proyectos con más tareas */}
      <div className="bg-white p-6 rounded-lg shadow border border-gray-200">
        <h3 className="text-lg font-semibold mb-4 text-gray-900">Proyectos con Más Tareas</h3>
        {projectsByTaskCount.length === 0 ? (
          <p className="text-gray-500 text-center py-4">No hay proyectos con tareas.</p>
        ) : (
          <div className="space-y-4">
            {projectsByTaskCount.map((project, index) => {
              const completion = getCompletionPercentage(project);
              const taskCount = project.tasks?.length || 0;
              
              return (
                <div key={project.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <div className="flex items-center justify-center w-8 h-8 bg-indigo-100 text-indigo-600 rounded-full text-sm font-bold">
                      {index + 1}
                    </div>
                    <div>
                      <h4 className="font-medium text-gray-900">{project.name}</h4>
                      <p className="text-sm text-gray-500">
                        {taskCount} tarea(s) • {completion}% completado
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-4">
                    <div className="text-right">
                      <div className="text-sm font-medium text-gray-900">
                        {project.tasks?.filter(t => t.status === 'completed').length || 0}/{taskCount}
                      </div>
                      <div className="text-xs text-gray-500">completadas</div>
                    </div>
                    
                    <div className="w-24 bg-gray-200 rounded-full h-2">
                      <div 
                        className="bg-green-500 h-2 rounded-full transition-all duration-300"
                        style={{ width: `${completion}%` }}
                      ></div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Resumen de proyectos */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-lg shadow border border-gray-200">
          <h3 className="text-lg font-semibold mb-4 text-gray-900">Resumen de Proyectos</h3>
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Proyectos con tareas</span>
              <span className="font-semibold">{stats.projectsWithTasks}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Proyectos sin tareas</span>
              <span className="font-semibold">{stats.projectsWithoutTasks}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Tasa de proyectos activos</span>
              <span className="font-semibold text-green-600">
                {stats.totalProjects > 0 ? Math.round((stats.projectsWithTasks / stats.totalProjects) * 100) : 0}%
              </span>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow border border-gray-200">
          <h3 className="text-lg font-semibold mb-4 text-gray-900">Proyectos Recientes</h3>
          {recentProjects.length === 0 ? (
            <p className="text-gray-500 text-center py-4">No hay proyectos recientes.</p>
          ) : (
            <div className="space-y-3">
              {recentProjects.map(project => (
                <div key={project.id} className="flex justify-between items-center p-2 hover:bg-gray-50 rounded">
                  <span className="font-medium text-gray-900 truncate">{project.name}</span>
                  <span className="text-sm text-gray-500">
                    {new Date(project.createdAt).toLocaleDateString('es-ES')}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProjectStats;