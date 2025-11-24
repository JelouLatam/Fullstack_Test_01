import { IProjectRepository, ProjectWithOwner } from '@shared/repositories/project.repository.interface';
import { IUserRepository } from '@shared/repositories/user.repository.interface';
import { CreateProjectDto, UpdateProjectDto } from '@features/projects/schemas';
import { NotFoundException, ForbiddenException, ConflictException, BadRequestException } from '@shared/exceptions';

export class ProjectService {
  constructor(
    private projectRepository: IProjectRepository,
    private userRepository: IUserRepository
  ) { }

  async listProjects(userId: number, page: number, limit: number): Promise<{ projects: ProjectWithOwner[]; total: number; page: number; totalPages: number }> {
    const offset = (page - 1) * limit;
    const [projects, total] = await Promise.all([
      this.projectRepository.findAllByUser(userId, limit, offset),
      this.projectRepository.countByUser(userId),
    ]);

    return {
      page,
      total,
      projects,
      totalPages: Math.ceil(total / limit),
    };
  }

  async getProjectById(projectId: number, userId: number): Promise<ProjectWithOwner> {
    const project = await this.projectRepository.findByIdWithOwner(projectId, userId);

    if (!project) {
      throw new NotFoundException('Project');
    }

    const hasAccess = await this.projectRepository.hasAccess(projectId, userId);
    if (!hasAccess) {
      throw new ForbiddenException('You do not have access to this project');
    }

    return project;
  }

  async createProject(dto: CreateProjectDto, ownerId: number): Promise<ProjectWithOwner> {
    const project = await this.projectRepository.create({
      name: dto.name,
      description: dto.description || null,
      ownerId,
    });

    return this.projectRepository.findByIdWithOwner(project.id, ownerId) as Promise<ProjectWithOwner>;
  }

  async updateProject(projectId: number, dto: UpdateProjectDto, userId: number): Promise<ProjectWithOwner> {
    const isOwner = await this.projectRepository.isOwner(projectId, userId);
    if (!isOwner) {
      throw new ForbiddenException('Only the project owner can update it');
    }

    await this.projectRepository.update(projectId, dto);
    return this.projectRepository.findByIdWithOwner(projectId, userId) as Promise<ProjectWithOwner>;
  }

  async deleteProject(projectId: number, userId: number): Promise<void> {
    const isOwner = await this.projectRepository.isOwner(projectId, userId);
    if (!isOwner) {
      throw new ForbiddenException('Only the project owner can delete it');
    }

    await this.projectRepository.delete(projectId);
  }

  async addCollaborator(projectId: number, collaboratorUserId: number, requestUserId: number): Promise<void> {
    const isOwner = await this.projectRepository.isOwner(projectId, requestUserId);
    if (!isOwner) {
      throw new ForbiddenException('Only the project owner can add collaborators');
    }

    if (collaboratorUserId === requestUserId) {
      throw new BadRequestException('Cannot add yourself as collaborator');
    }

    const userExists = await this.userRepository.findById(collaboratorUserId);
    if (!userExists) {
      throw new NotFoundException('User');
    }

    const isAlreadyCollaborator = await this.projectRepository.isCollaborator(projectId, collaboratorUserId);
    if (isAlreadyCollaborator) {
      throw new ConflictException('User is already a collaborator');
    }

    await this.projectRepository.addCollaborator(projectId, collaboratorUserId);
  }

  async removeCollaborator(projectId: number, collaboratorUserId: number, requestUserId: number): Promise<void> {
    const isOwner = await this.projectRepository.isOwner(projectId, requestUserId);
    if (!isOwner) {
      throw new ForbiddenException('Only the project owner can remove collaborators');
    }

    await this.projectRepository.removeCollaborator(projectId, collaboratorUserId);
  }

  async getCollaborators(projectId: number, userId: number): Promise<Array<{ id: number; name: string; email: string; addedAt: Date }>> {
    const hasAccess = await this.projectRepository.hasAccess(projectId, userId);
    if (!hasAccess) {
      throw new ForbiddenException('You do not have access to this project');
    }

    return this.projectRepository.getCollaborators(projectId);
  }
}