// frontend/src/components/tasks/EditTaskForm.tsx - ACTUALIZAR
import React, { useState, useEffect } from 'react';
import { Task, Project, User, UpdateTaskData, TaskStatus } from '../../types';
import { taskService } from '../../services/taskService';
import { projectService } from '../../services/projectService';

interface EditTaskFormProps {
  task: Task;
  onTaskUpdated: () => void;
  onCancel: () => void;
}

const EditTaskForm: React.FC<EditTaskFormProps> = ({ 
  task, 
  onTaskUpdated, 
  onCancel 
}) => {
  const [formData, setFormData] = useState<UpdateTaskData & { projectId: string }>({
    title: task.title,
    description: task.description || '',
    status: task.status,
    priority: task.priority,
    dueDate: task.dueDate || '',
    assigneeId: task.assigneeId || '',
    projectId: task.projectId
  });
  const [projects, setProjects] = useState<Project[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Cargar proyectos y usuarios disponibles
  useEffect(() => {
    const loadData = async () => {
      try {
        const projectsResponse = await projectService.getProjects();
        setProjects(projectsResponse.projects);
        
        // Para simplificar, usamos los colaboradores de los proyectos como usuarios disponibles
        const allUsers = new Map<string, User>();
        
        projectsResponse.projects.forEach(project => {
          // Agregar propietario
          allUsers.set(project.owner.id, project.owner);
          
          // Agregar colaboradores
          project.collaborators.forEach(collaborator => {
            allUsers.set(collaborator.id, collaborator);
          });
        });
        
        setUsers(Array.from(allUsers.values()));
        
      } catch (error) {
        console.error('Error loading data:', error);
        setError('Error al cargar los datos necesarios');
      }
    };

    loadData();
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    if (!formData.title?.trim()) {
      setError('El título de la tarea es requerido');
      return;
    }

    if (!formData.projectId) {
      setError('Debes seleccionar un proyecto');
      return;
    }

    setLoading(true);
    try {
      await taskService.updateTask(task.id, formData);
      onTaskUpdated();
    } catch (err: any) {
      setError(err.response?.data?.error || 'Error al actualizar la tarea');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow-md border border-blue-100">
      <h3 className="text-lg font-semibold mb-4 text-gray-900">Editar Tarea</h3>
      
      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Proyecto */}
        <div>
          <label htmlFor="projectId" className="block text-sm font-medium text-gray-700">
            Proyecto *
          </label>
          <select
            id="projectId"
            name="projectId"
            required
            value={formData.projectId}
            onChange={handleChange}
            className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
          >
            <option value="">Selecciona un proyecto</option>
            {projects.map(project => (
              <option key={project.id} value={project.id}>
                {project.name} {project.owner && `(de ${project.owner.name})`}
              </option>
            ))}
          </select>
        </div>

        {/* Título */}
        <div>
          <label htmlFor="title" className="block text-sm font-medium text-gray-700">
            Título de la Tarea *
          </label>
          <input
            type="text"
            id="title"
            name="title"
            required
            value={formData.title || ''}
            onChange={handleChange}
            className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
            placeholder="¿Qué necesita hacerse?"
          />
        </div>

        {/* Descripción */}
        <div>
          <label htmlFor="description" className="block text-sm font-medium text-gray-700">
            Descripción
          </label>
          <textarea
            id="description"
            name="description"
            rows={3}
            value={formData.description || ''}
            onChange={handleChange}
            className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
            placeholder="Describe los detalles de la tarea..."
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Estado */}
          <div>
            <label htmlFor="status" className="block text-sm font-medium text-gray-700">
              Estado
            </label>
            <select
              id="status"
              name="status"
              value={formData.status || 'pending'}
              onChange={handleChange}
              className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
            >
              <option value="pending">Pendiente</option>
              <option value="in-progress">En Progreso</option>
              <option value="completed">Completada</option>
            </select>
          </div>

          {/* Prioridad */}
          <div>
            <label htmlFor="priority" className="block text-sm font-medium text-gray-700">
              Prioridad
            </label>
            <select
              id="priority"
              name="priority"
              value={formData.priority || 'medium'}
              onChange={handleChange}
              className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
            >
              <option value="low">Baja</option>
              <option value="medium">Media</option>
              <option value="high">Alta</option>
            </select>
          </div>

          {/* Fecha de vencimiento */}
          <div>
            <label htmlFor="dueDate" className="block text-sm font-medium text-gray-700">
              Fecha de Vencimiento
            </label>
            <input
              type="date"
              id="dueDate"
              name="dueDate"
              value={formData.dueDate || ''}
              onChange={handleChange}
              min={new Date().toISOString().split('T')[0]}
              className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
            />
          </div>
        </div>

        {/* Asignado a */}
        <div>
          <label htmlFor="assigneeId" className="block text-sm font-medium text-gray-700">
            Asignar a
          </label>
          <select
            id="assigneeId"
            name="assigneeId"
            value={formData.assigneeId || ''}
            onChange={handleChange}
            className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
          >
            <option value="">Sin asignar</option>
            {users.map(user => (
              <option key={user.id} value={user.id}>
                {user.name} ({user.email})
              </option>
            ))}
          </select>
        </div>

        <div className="flex justify-end space-x-3 pt-4">
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={loading}
            className="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50"
          >
            {loading ? 'Actualizando...' : 'Actualizar Tarea'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default EditTaskForm;