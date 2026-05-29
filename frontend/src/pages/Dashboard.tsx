// frontend/src/pages/Dashboard.tsx - VERSIÓN MEJORADA
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { DashboardStats, Project } from '../types';
import { projectService } from '../services/projectService';
import { taskService } from '../services/taskService';
import { dashboardService } from '../services/dashboardService';
import ProjectStats from '../components/dashboard/ProjectStats';

const Dashboard: React.FC = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'overview' | 'detailed'>('overview');

  useEffect(() => {
    const loadDashboardData = async () => {
      try {
        // Cargar proyectos primero
        const projectsResponse = await projectService.getProjects();
        setProjects(projectsResponse.projects);

        // Intentar cargar estadísticas del dashboard
        try {
          const response = await dashboardService.getDashboardStats();
          setStats(response.stats);
        } catch (error) {
          console.log('Dashboard API no disponible, usando datos locales');
          await loadFallbackData(projectsResponse.projects);
        }
      } catch (error) {
        console.error('Error loading dashboard:', error);
        await loadFallbackData([]);
      } finally {
        setLoading(false);
      }
    };

    const loadFallbackData = async (projectsData: Project[]) => {
      try {
        const tasksResponse = await taskService.getTasks();
        const tasks = tasksResponse.tasks;
        
        setStats({
          user: user!,
          overview: {
            totalProjects: projectsData.length,
            totalTasks: tasks.length,
            completedTasks: tasks.filter(t => t.status === 'completed').length,
            pendingTasks: tasks.filter(t => t.status === 'pending').length
          },
          tasks: {
            byStatus: {
              pending: tasks.filter(t => t.status === 'pending').length,
              inProgress: tasks.filter(t => t.status === 'in-progress').length,
              completed: tasks.filter(t => t.status === 'completed').length
            },
            byPriority: {
              low: tasks.filter(t => t.priority === 'low').length,
              medium: tasks.filter(t => t.priority === 'medium').length,
              high: tasks.filter(t => t.priority === 'high').length
            }
          },
          recent: {
            projects: projectsData.slice(0, 5).map(p => ({
              id: p.id,
              name: p.name,
              taskCount: p.tasks?.length || 0,
              createdAt: p.createdAt
            })),
            tasks: tasks.slice(0, 10).map(t => ({
              id: t.id,
              title: t.title,
              status: t.status,
              priority: t.priority,
              projectName: t.project?.name || 'Sin proyecto',
              dueDate: t.dueDate,
              createdAt: t.createdAt
            }))
          }
        });
      } catch (error) {
        console.error('Error loading fallback data:', error);
      }
    };

    loadDashboardData();
  }, [user]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="text-lg">Cargando dashboard...</div>
      </div>
    );
  }

  if (!stats) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="text-lg">Error cargando el dashboard</div>
      </div>
    );
  }

  return (
    <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
      <div className="px-4 py-6 sm:px-0">
        {/* Header de la página */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-600 mt-2">
            Resumen de tus proyectos y tareas
          </p>
        </div>

        {/* Tabs de navegación */}
        <div className="mb-6 border-b border-gray-200">
          <nav className="-mb-px flex space-x-8">
            <button
              onClick={() => setActiveTab('overview')}
              className={`py-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'overview'
                  ? 'border-indigo-500 text-indigo-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Vista General
            </button>
            <button
              onClick={() => setActiveTab('detailed')}
              className={`py-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'detailed'
                  ? 'border-indigo-500 text-indigo-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Estadísticas Detalladas
            </button>
          </nav>
        </div>

        {activeTab === 'overview' ? (
          /* VISTA GENERAL */
          <div className="space-y-6">
            {/* Estadísticas Principales */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="bg-white p-6 rounded-lg shadow border border-gray-200">
                <h3 className="text-lg font-medium text-gray-900 mb-2">Proyectos Totales</h3>
                <p className="text-3xl font-bold text-indigo-600">{stats.overview.totalProjects}</p>
                <p className="text-sm text-gray-500 mt-1">Todos tus proyectos</p>
              </div>
              <div className="bg-white p-6 rounded-lg shadow border border-gray-200">
                <h3 className="text-lg font-medium text-gray-900 mb-2">Total Tareas</h3>
                <p className="text-3xl font-bold text-indigo-600">{stats.overview.totalTasks}</p>
                <p className="text-sm text-gray-500 mt-1">Todas las tareas</p>
              </div>
              <div className="bg-white p-6 rounded-lg shadow border border-gray-200">
                <h3 className="text-lg font-medium text-gray-900 mb-2">Completadas</h3>
                <p className="text-3xl font-bold text-green-600">{stats.overview.completedTasks}</p>
                <p className="text-sm text-gray-500 mt-1">Tareas finalizadas</p>
              </div>
              <div className="bg-white p-6 rounded-lg shadow border border-gray-200">
                <h3 className="text-lg font-medium text-gray-900 mb-2">Pendientes</h3>
                <p className="text-3xl font-bold text-yellow-600">{stats.overview.pendingTasks}</p>
                <p className="text-sm text-gray-500 mt-1">Por hacer</p>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Tareas por Estado */}
              <div className="bg-white p-6 rounded-lg shadow border border-gray-200">
                <h3 className="text-lg font-medium mb-4">Tareas por Estado</h3>
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span>Pendientes</span>
                    <span className="font-semibold">{stats.tasks.byStatus.pending}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span>En Progreso</span>
                    <span className="font-semibold">{stats.tasks.byStatus.inProgress}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span>Completadas</span>
                    <span className="font-semibold">{stats.tasks.byStatus.completed}</span>
                  </div>
                </div>
              </div>

              {/* Tareas por Prioridad */}
              <div className="bg-white p-6 rounded-lg shadow border border-gray-200">
                <h3 className="text-lg font-medium mb-4">Tareas por Prioridad</h3>
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span>Alta</span>
                    <span className="font-semibold text-red-600">{stats.tasks.byPriority.high}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span>Media</span>
                    <span className="font-semibold text-orange-600">{stats.tasks.byPriority.medium}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span>Baja</span>
                    <span className="font-semibold text-gray-600">{stats.tasks.byPriority.low}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Proyectos Recientes */}
            <div className="bg-white p-6 rounded-lg shadow border border-gray-200">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-medium">Proyectos Recientes</h3>
                <Link to="/projects" className="text-indigo-600 hover:text-indigo-800 text-sm">
                  Ver todos →
                </Link>
              </div>
              {stats.recent.projects.length === 0 ? (
                <p className="text-gray-500 text-center py-4">No hay proyectos recientes</p>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {stats.recent.projects.map(project => (
                    <div key={project.id} className="border rounded-lg p-4 hover:shadow-md transition-shadow">
                      <h4 className="font-medium text-gray-900">{project.name}</h4>
                      <div className="flex justify-between items-center mt-2 text-sm text-gray-500">
                        <span>Tareas: {project.taskCount}</span>
                        <span>{new Date(project.createdAt).toLocaleDateString()}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        ) : (
          /* ESTADÍSTICAS DETALLADAS */
          <ProjectStats projects={projects} />
        )}
      </div>
    </main>
  );
};

export default Dashboard;