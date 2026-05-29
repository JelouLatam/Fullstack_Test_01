import { AppDataSource } from '../config/database';
import { Project } from '../entities/Project';
import { User } from '../entities/User';
import { CreateProjectDto, UpdateProjectDto, AddCollaboratorDto } from '../dto/project.dto';

const projectRepository = AppDataSource.getRepository(Project);
const userRepository = AppDataSource.getRepository(User);

export class ProjectService {
  // Crear nuevo proyecto
  static async createProject(projectData: CreateProjectDto, ownerId: string): Promise<Project> {
    const owner = await userRepository.findOne({ where: { id: ownerId } });
    if (!owner) {
      throw new Error('Owner not found');
    }

    const project = projectRepository.create({
      ...projectData,
      owner,
      ownerId,
    });

    return await projectRepository.save(project);
  }

  // Obtener todos los proyectos del usuario (como owner o colaborador)
  static async getUserProjects(userId: string): Promise<Project[]> {
    return await projectRepository.find({
      where: [
        { ownerId: userId },
        { collaborators: { id: userId } }
      ],
      relations: ['owner', 'collaborators', 'tasks'],
      order: { createdAt: 'DESC' }
    });
  }

  // Obtener proyecto por ID
  static async getProjectById(projectId: string, userId: string): Promise<Project> {
    const project = await projectRepository.findOne({
      where: { id: projectId },
      relations: ['owner', 'collaborators', 'tasks', 'tasks.assignee']
    });

    if (!project) {
      throw new Error('Project not found');
    }

    // Verificar que el usuario tiene acceso (owner o colaborador)
    const isOwner = project.ownerId === userId;
    const isCollaborator = project.collaborators.some(collab => collab.id === userId);
    
    if (!isOwner && !isCollaborator) {
      throw new Error('Access denied');
    }

    return project;
  }

  // Actualizar proyecto
  static async updateProject(projectId: string, updateData: UpdateProjectDto, userId: string): Promise<Project> {
    const project = await projectRepository.findOne({
      where: { id: projectId },
      relations: ['owner']
    });

    if (!project) {
      throw new Error('Project not found');
    }

    // Solo el owner puede actualizar
    if (project.ownerId !== userId) {
      throw new Error('Only project owner can update project');
    }

    Object.assign(project, updateData);
    return await projectRepository.save(project);
  }

  // Eliminar proyecto
  static async deleteProject(projectId: string, userId: string): Promise<void> {
    const project = await projectRepository.findOne({
      where: { id: projectId },
      relations: ['owner']
    });

    if (!project) {
      throw new Error('Project not found');
    }

    // Solo el owner puede eliminar
    if (project.ownerId !== userId) {
      throw new Error('Only project owner can delete project');
    }

    await projectRepository.remove(project);
  }

  // Agregar colaborador
  static async addCollaborator(projectId: string, collaboratorData: AddCollaboratorDto, userId: string): Promise<Project> {
    const project = await projectRepository.findOne({
      where: { id: projectId },
      relations: ['owner', 'collaborators']
    });

    if (!project) {
      throw new Error('Project not found');
    }

    // Solo el owner puede agregar colaboradores
    if (project.ownerId !== userId) {
      throw new Error('Only project owner can add collaborators');
    }

    // Buscar usuario por email
    const collaborator = await userRepository.findOne({ 
      where: { email: collaboratorData.email } 
    });

    if (!collaborator) {
      throw new Error('User not found with this email');
    }

    // Evitar agregar al owner como colaborador
    if (collaborator.id === userId) {
      throw new Error('Cannot add project owner as collaborator');
    }

    // Evitar agregar colaborador duplicado
    const alreadyCollaborator = project.collaborators.some(collab => collab.id === collaborator.id);
    if (alreadyCollaborator) {
      throw new Error('User is already a collaborator');
    }

    project.collaborators.push(collaborator);
    return await projectRepository.save(project);
  }

  // Remover colaborador
  static async removeCollaborator(projectId: string, collaboratorId: string, userId: string): Promise<Project> {
    const project = await projectRepository.findOne({
      where: { id: projectId },
      relations: ['owner', 'collaborators']
    });

    if (!project) {
      throw new Error('Project not found');
    }

    // Solo el owner puede remover colaboradores
    if (project.ownerId !== userId) {
      throw new Error('Only project owner can remove collaborators');
    }

    project.collaborators = project.collaborators.filter(collab => collab.id !== collaboratorId);
    return await projectRepository.save(project);
  }
}
