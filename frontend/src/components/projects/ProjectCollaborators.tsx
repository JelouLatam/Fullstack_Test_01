// frontend/src/components/projects/ProjectCollaborators.tsx
import React, { useState } from 'react';
import { Project } from '../../types';
import { projectService } from '../../services/projectService';

interface ProjectCollaboratorsProps {
  project: Project;
  onCollaboratorsUpdated: () => void;
  onClose: () => void;
}

const ProjectCollaborators: React.FC<ProjectCollaboratorsProps> = ({ 
  project, 
  onCollaboratorsUpdated,
  onClose
}) => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleAddCollaborator = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    
    if (!email.trim()) {
      setError('El email es requerido');
      return;
    }

    // Validación básica de email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setError('Por favor ingresa un email válido');
      return;
    }

    setLoading(true);
    try {
      await projectService.addCollaborator(project.id, email);
      setSuccess(`Colaborador ${email} agregado exitosamente`);
      setEmail('');
      onCollaboratorsUpdated();
    } catch (err: any) {
      setError(err.response?.data?.error || 'Error al agregar colaborador');
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveCollaborator = async (collaboratorId: string, collaboratorName: string) => {
    if (!window.confirm(`¿Estás seguro de que quieres remover a ${collaboratorName} del proyecto?`)) {
      return;
    }

    try {
      await projectService.removeCollaborator(project.id, collaboratorId);
      setSuccess('Colaborador removido exitosamente');
      onCollaboratorsUpdated();
    } catch (error: any) {
      setError(error.response?.data?.error || 'Error al remover colaborador');
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-md w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          {/* Header */}
          <div className="flex justify-between items-start mb-4">
            <div>
              <h2 className="text-xl font-bold text-gray-900">Gestión de Colaboradores</h2>
              <p className="text-sm text-gray-600 mt-1">Proyecto: {project.name}</p>
            </div>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 text-2xl"
            >
              ×
            </button>
          </div>

          {/* Mensajes de estado */}
          {error && (
            <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
              {error}
            </div>
          )}
          
          {success && (
            <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded mb-4">
              {success}
            </div>
          )}

          {/* Formulario para agregar colaborador */}
          <div className="mb-6">
            <h3 className="text-lg font-medium text-gray-900 mb-3">Agregar Colaborador</h3>
            <form onSubmit={handleAddCollaborator}>
              <div className="flex space-x-2">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="email@ejemplo.com"
                  className="flex-1 border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 text-sm"
                  required
                />
                <button
                  type="submit"
                  disabled={loading}
                  className="px-4 py-2 bg-green-600 text-white rounded-md text-sm font-medium hover:bg-green-700 disabled:opacity-50 whitespace-nowrap"
                >
                  {loading ? 'Agregando...' : 'Agregar'}
                </button>
              </div>
            </form>
          </div>

          {/* Lista de colaboradores actuales */}
          <div>
            <h3 className="text-lg font-medium text-gray-900 mb-3">Colaboradores del Proyecto</h3>
            
            {/* Propietario */}
            <div className="mb-4 p-3 bg-blue-50 rounded-lg border border-blue-200">
              <div className="flex justify-between items-center">
                <div>
                  <span className="font-medium text-blue-900">{project.owner.name}</span>
                  <span className="text-blue-700 text-sm ml-2">({project.owner.email})</span>
                  <span className="ml-2 px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full">Propietario</span>
                </div>
              </div>
            </div>

            {/* Colaboradores */}
            {project.collaborators.length === 0 ? (
              <div className="text-center py-6 border-2 border-dashed border-gray-300 rounded-lg">
                <p className="text-gray-500">No hay colaboradores en este proyecto.</p>
                <p className="text-gray-400 text-sm mt-1">Agrega colaboradores usando el formulario arriba.</p>
              </div>
            ) : (
              <div className="space-y-2 max-h-60 overflow-y-auto">
                {project.collaborators.map(collaborator => (
                  <div key={collaborator.id} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg border border-gray-200">
                    <div>
                      <span className="font-medium text-gray-900">{collaborator.name}</span>
                      <span className="text-gray-600 text-sm ml-2">({collaborator.email})</span>
                    </div>
                    <button
                      onClick={() => handleRemoveCollaborator(collaborator.id, collaborator.name)}
                      className="text-red-600 hover:text-red-800 text-sm font-medium px-2 py-1 rounded hover:bg-red-50 transition-colors"
                      title="Remover colaborador"
                    >
                      Remover
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Footer con estadísticas */}
          <div className="mt-6 pt-4 border-t border-gray-200">
            <div className="flex justify-between text-sm text-gray-600">
              <span>Total colaboradores: {project.collaborators.length + 1}</span>
              <span>Propietario + {project.collaborators.length} colaborador(es)</span>
            </div>
          </div>

          {/* Botón de cierre */}
          <div className="flex justify-end mt-6">
            <button
              onClick={onClose}
              className="px-4 py-2 bg-gray-600 text-white rounded-md text-sm font-medium hover:bg-gray-700"
            >
              Cerrar
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProjectCollaborators;