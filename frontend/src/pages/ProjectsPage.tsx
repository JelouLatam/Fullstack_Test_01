// frontend/src/pages/ProjectsPage.tsx
import React, { useState, useEffect } from 'react';
import { Project } from '../types';
import { projectService } from '../services/projectService';
import ProjectList from '../components/projects/ProjectList';
import CreateProjectForm from '../components/projects/CreateProjectForm';

const ProjectsPage: React.FC = () => {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateForm, setShowCreateForm] = useState(false);

  const loadProjects = async () => {
    try {
      const response = await projectService.getProjects();
      setProjects(response.projects);
    } catch (error) {
      console.error('Error loading projects:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProjects();
  }, []);

  const handleProjectCreated = () => {
    setShowCreateForm(false);
    loadProjects();
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="text-lg">Cargando proyectos...</div>
      </div>
    );
  }

  return (
    <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
      <div className="px-4 py-6 sm:px-0">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Mis Proyectos</h1>
            <p className="text-gray-600 mt-1">
              Gestiona y organiza todos tus proyectos
            </p>
          </div>
          <button
            onClick={() => setShowCreateForm(true)}
            className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-md text-sm font-medium flex items-center space-x-2"
          >
            <span>+</span>
            <span>Nuevo Proyecto</span>
          </button>
        </div>

        {showCreateForm && (
          <div className="mb-6">
            <CreateProjectForm
              onProjectCreated={handleProjectCreated}
              onCancel={() => setShowCreateForm(false)}
            />
          </div>
        )}

        {projects.length === 0 ? (
          <div className="bg-white rounded-lg shadow-md p-8 text-center">
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              No tienes proyectos aún
            </h3>
            <p className="text-gray-600 mb-4">
              Crea tu primer proyecto para empezar a organizar tus tareas.
            </p>
            <button
              onClick={() => setShowCreateForm(true)}
              className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-md text-sm font-medium"
            >
              Crear Primer Proyecto
            </button>
          </div>
        ) : (
          <ProjectList projects={projects} onProjectUpdate={loadProjects} />
        )}
      </div>
    </main>
  );
};

export default ProjectsPage;