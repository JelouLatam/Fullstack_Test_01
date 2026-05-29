import { Request, Response } from 'express';
import { ProjectService } from '../services/project.service';
import { CreateProjectDto, UpdateProjectDto, AddCollaboratorDto } from '../dto/project.dto';

export class ProjectController {
  // Crear proyecto
  static async createProject(req: Request, res: Response) {
    try {
      const projectData: CreateProjectDto = req.body;
      const userId = (req as any).userId;

      if (!projectData.name) {
        return res.status(400).json({ error: 'Project name is required' });
      }

      const project = await ProjectService.createProject(projectData, userId);
      res.status(201).json({ message: 'Project created successfully', project });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
      res.status(400).json({ error: errorMessage });
    }
  }

  // Obtener proyectos del usuario
  static async getUserProjects(req: Request, res: Response) {
    try {
      const userId = (req as any).userId;
      const projects = await ProjectService.getUserProjects(userId);
      res.status(200).json({ projects });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
      res.status(500).json({ error: errorMessage });
    }
  }

  // Obtener proyecto por ID
  static async getProjectById(req: Request, res: Response) {
    try {
      const projectId = req.params.id;
      const userId = (req as any).userId;

      const project = await ProjectService.getProjectById(projectId, userId);
      res.status(200).json({ project });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
      res.status(404).json({ error: errorMessage });
    }
  }

  // Actualizar proyecto
  static async updateProject(req: Request, res: Response) {
    try {
      const projectId = req.params.id;
      const updateData: UpdateProjectDto = req.body;
      const userId = (req as any).userId;

      const project = await ProjectService.updateProject(projectId, updateData, userId);
      res.status(200).json({ message: 'Project updated successfully', project });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
      res.status(400).json({ error: errorMessage });
    }
  }

  // Eliminar proyecto
  static async deleteProject(req: Request, res: Response) {
    try {
      const projectId = req.params.id;
      const userId = (req as any).userId;

      await ProjectService.deleteProject(projectId, userId);
      res.status(200).json({ message: 'Project deleted successfully' });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
      res.status(400).json({ error: errorMessage });
    }
  }

  // Agregar colaborador
  static async addCollaborator(req: Request, res: Response) {
    try {
      const projectId = req.params.id;
      const collaboratorData: AddCollaboratorDto = req.body;
      const userId = (req as any).userId;

      if (!collaboratorData.email) {
        return res.status(400).json({ error: 'Collaborator email is required' });
      }

      const project = await ProjectService.addCollaborator(projectId, collaboratorData, userId);
      res.status(200).json({ message: 'Collaborator added successfully', project });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
      res.status(400).json({ error: errorMessage });
    }
  }

  // Remover colaborador
  static async removeCollaborator(req: Request, res: Response) {
    try {
      const projectId = req.params.id;
      const collaboratorId = req.params.collaboratorId;
      const userId = (req as any).userId;

      const project = await ProjectService.removeCollaborator(projectId, collaboratorId, userId);
      res.status(200).json({ message: 'Collaborator removed successfully', project });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
      res.status(400).json({ error: errorMessage });
    }
  }
}
