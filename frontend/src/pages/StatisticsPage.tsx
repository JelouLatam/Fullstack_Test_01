// frontend/src/pages/StatisticsPage.tsx
import React, { useState, useEffect } from 'react';
import { Project } from '../types';
import { projectService } from '../services/projectService';
import ProjectStats from '../components/dashboard/ProjectStats';

const StatisticsPage: React.FC = () => {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [timeRange, setTimeRange] = useState<'all' | 'month' | 'week'>('all');

  useEffect(() => {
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

    loadProjects();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="text-lg">Cargando estadísticas...</div>
      </div>
    );
  }

  return (
    <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
      <div className="px-4 py-6 sm:px-0">
        {/* Header */}
        <div className="mb-8">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Estadísticas de Proyectos</h1>
              <p className="text-gray-600 mt-2">
                Análisis detallado del rendimiento de tus proyectos
              </p>
            </div>
            
            {/* Filtro de tiempo */}
            <div className="flex space-x-2">
              <select
                value={timeRange}
                onChange={(e) => setTimeRange(e.target.value as any)}
                className="border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
              >
                <option value="all">Todo el tiempo</option>
                <option value="month">Último mes</option>
                <option value="week">Última semana</option>
              </select>
            </div>
          </div>
        </div>

        {/* Estadísticas */}
        <ProjectStats projects={projects} />
      </div>
    </main>
  );
};

export default StatisticsPage;