// frontend/src/pages/TasksPage.tsx - VERSIÓN COMPLETA CON CRUD
import React, { useState, useEffect } from 'react';
import { Task, Project, TaskStatus } from '../types';
import { taskService } from '../services/taskService';
import { projectService } from '../services/projectService';
import CreateTaskForm from '../components/tasks/CreateTaskForm';
import EditTaskForm from '../components/tasks/EditTaskForm';

const TasksPage: React.FC = () => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [filters, setFilters] = useState({
    status: '',
    priority: '',
    projectId: ''
  });

  const loadData = async () => {
    try {
      const [tasksResponse, projectsResponse] = await Promise.all([
        taskService.getTasks(filters),
        projectService.getProjects()
      ]);
      setTasks(tasksResponse.tasks);
      setProjects(projectsResponse.projects);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [filters]);

  const handleFilterChange = (key: string, value: string) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const handleTaskCreated = () => {
    setShowCreateForm(false);
    loadData();
  };

  const handleTaskUpdated = () => {
    setEditingTask(null);
    loadData();
  };

  const handleDeleteTask = async (taskId: string, taskTitle: string) => {
    if (!window.confirm(`¿Estás seguro de que quieres eliminar la tarea "${taskTitle}"?`)) {
      return;
    }

    try {
      await taskService.deleteTask(taskId);
      loadData();
    } catch (error) {
      console.error('Error deleting task:', error);
      alert('Error al eliminar la tarea');
    }
  };


const handleStatusChange = async (taskId: string, newStatus: string) => {
  try {
    // CORREGIDO: Usar el tipo correcto
    await taskService.updateTask(taskId, { status: newStatus as TaskStatus });
    loadData();
  } catch (error) {
    console.error('Error updating task status:', error);
    alert('Error al actualizar el estado de la tarea');
  }
};

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      'pending': { color: 'bg-yellow-100 text-yellow-800', label: 'Pendiente' },
      'in-progress': { color: 'bg-blue-100 text-blue-800', label: 'En Progreso' },
      'completed': { color: 'bg-green-100 text-green-800', label: 'Completada' }
    };
    const config = statusConfig[status as keyof typeof statusConfig] || statusConfig.pending;
    return <span className={`px-2 py-1 rounded-full text-xs font-medium ${config.color}`}>{config.label}</span>;
  };

  const getPriorityBadge = (priority: string) => {
    const priorityConfig = {
      'low': { color: 'bg-gray-100 text-gray-800', label: 'Baja' },
      'medium': { color: 'bg-orange-100 text-orange-800', label: 'Media' },
      'high': { color: 'bg-red-100 text-red-800', label: 'Alta' }
    };
    const config = priorityConfig[priority as keyof typeof priorityConfig] || priorityConfig.medium;
    return <span className={`px-2 py-1 rounded-full text-xs font-medium ${config.color}`}>{config.label}</span>;
  };

  const clearFilters = () => {
    setFilters({
      status: '',
      priority: '',
      projectId: ''
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="text-lg">Cargando tareas...</div>
      </div>
    );
  }

  return (
    <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
      <div className="px-4 py-6 sm:px-0">
        {/* Header de la página */}
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Tareas</h1>
            <p className="text-gray-600 mt-1">
              Gestiona y organiza todas tus tareas
            </p>
          </div>
          <button
            onClick={() => setShowCreateForm(true)}
            className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-md text-sm font-medium flex items-center space-x-2"
          >
            <span>+</span>
            <span>Nueva Tarea</span>
          </button>
        </div>

        {/* Formulario de creación */}
        {showCreateForm && (
          <div className="mb-6">
            <CreateTaskForm
              onTaskCreated={handleTaskCreated}
              onCancel={() => setShowCreateForm(false)}
            />
          </div>
        )}

        {/* Formulario de edición */}
        {editingTask && (
          <div className="mb-6">
            <EditTaskForm
              task={editingTask}
              onTaskUpdated={handleTaskUpdated}
              onCancel={() => setEditingTask(null)}
            />
          </div>
        )}

        {/* Filtros */}
        <div className="bg-white p-6 rounded-lg shadow-md mb-6">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-medium">Filtros</h3>
            <button
              onClick={clearFilters}
              className="text-sm text-indigo-600 hover:text-indigo-800 font-medium"
            >
              Limpiar filtros
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Estado</label>
              <select
                value={filters.status}
                onChange={(e) => handleFilterChange('status', e.target.value)}
                className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
              >
                <option value="">Todos</option>
                <option value="pending">Pendiente</option>
                <option value="in-progress">En Progreso</option>
                <option value="completed">Completada</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Prioridad</label>
              <select
                value={filters.priority}
                onChange={(e) => handleFilterChange('priority', e.target.value)}
                className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
              >
                <option value="">Todas</option>
                <option value="low">Baja</option>
                <option value="medium">Media</option>
                <option value="high">Alta</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Proyecto</label>
              <select
                value={filters.projectId}
                onChange={(e) => handleFilterChange('projectId', e.target.value)}
                className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
              >
                <option value="">Todos</option>
                {projects.map(project => (
                  <option key={project.id} value={project.id}>{project.name}</option>
                ))}
              </select>
            </div>
            <div className="flex items-end">
              <div className="text-sm text-gray-500 bg-gray-100 p-2 rounded w-full text-center">
                {tasks.length} tarea(s) encontrada(s)
              </div>
            </div>
          </div>
        </div>

        {/* Lista de Tareas */}
        <div className="bg-white rounded-lg shadow">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-xl font-semibold">Lista de Tareas</h2>
          </div>
          
          {tasks.length === 0 ? (
            <div className="p-8 text-center">
              <p className="text-gray-500">No se encontraron tareas con los filtros seleccionados.</p>
              {Object.values(filters).some(filter => filter !== '') && (
                <button
                  onClick={clearFilters}
                  className="text-indigo-600 hover:text-indigo-800 mt-2 text-sm font-medium"
                >
                  Mostrar todas las tareas
                </button>
              )}
            </div>
          ) : (
            <div className="divide-y divide-gray-200">
              {tasks.map(task => (
                <div key={task.id} className="p-6 hover:bg-gray-50 transition-colors">
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <div className="flex items-start space-x-3">
                        {/* Checkbox para estado */}
                        <input
                          type="checkbox"
                          checked={task.status === 'completed'}
                          onChange={(e) => handleStatusChange(
                            task.id, 
                            e.target.checked ? 'completed' : 'pending'
                          )}
                          className="mt-1 h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
                        />
                        
                        <div className="flex-1">
                          <h3 className={`text-lg font-medium ${
                            task.status === 'completed' ? 'text-gray-500 line-through' : 'text-gray-900'
                          }`}>
                            {task.title}
                          </h3>
                          <p className="text-gray-600 mt-1">{task.description}</p>
                          
                          <div className="flex items-center space-x-4 mt-3">
                            {getStatusBadge(task.status)}
                            {getPriorityBadge(task.priority)}
                            <span className="text-sm text-gray-500 flex items-center space-x-1">
                              <span>📁</span>
                              <span>Proyecto: {task.project?.name || 'Sin proyecto'}</span>
                            </span>
                            {task.assignee && (
                              <span className="text-sm text-gray-500 flex items-center space-x-1">
                                <span>👤</span>
                                <span>Asignado a: {task.assignee.name}</span>
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex space-x-2 ml-4">
                      <button
                        onClick={() => setEditingTask(task)}
                        className="text-indigo-600 hover:text-indigo-900 text-sm font-medium px-3 py-1 rounded hover:bg-indigo-50 transition-colors"
                        title="Editar tarea"
                      >
                        Editar
                      </button>
                      <button
                        onClick={() => handleDeleteTask(task.id, task.title)}
                        className="text-red-600 hover:text-red-900 text-sm font-medium px-3 py-1 rounded hover:bg-red-50 transition-colors"
                        title="Eliminar tarea"
                      >
                        Eliminar
                      </button>
                    </div>
                  </div>
                  
                  <div className="flex justify-between items-center mt-4 text-sm text-gray-500">
                    <span>
                      Creada: {new Date(task.createdAt).toLocaleDateString('es-ES', {
                        day: '2-digit',
                        month: '2-digit',
                        year: 'numeric'
                      })}
                    </span>
                    {task.dueDate && (
                      <span className={`${
                        new Date(task.dueDate) < new Date() && task.status !== 'completed' 
                          ? 'text-red-600 font-medium' 
                          : ''
                      }`}>
                        Vence: {new Date(task.dueDate).toLocaleDateString('es-ES', {
                          day: '2-digit',
                          month: '2-digit',
                          year: 'numeric'
                        })}
                        {new Date(task.dueDate) < new Date() && task.status !== 'completed' && ' ⚠️'}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </main>
  );
};

export default TasksPage;