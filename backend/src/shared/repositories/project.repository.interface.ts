import { Project, NewProject } from '@shared/db/schema';

export interface ProjectWithOwner extends Project {
  ownerName: string;
  ownerEmail: string;
  isCollaborator?: boolean;
}

export interface IProjectRepository {
  findById(id: number): Promise<Project | null>;
  findByIdWithOwner(id: number, userId?: number): Promise<ProjectWithOwner | null>;
  findAllByUser(userId: number, limit: number, offset: number): Promise<ProjectWithOwner[]>;
  countByUser(userId: number): Promise<number>;
  create(project: Omit<NewProject, 'id' | 'createdAt' | 'updatedAt'>): Promise<Project>;
  update(id: number, data: Partial<Omit<Project, 'id' | 'ownerId' | 'createdAt' | 'updatedAt'>>): Promise<Project>;
  delete(id: number): Promise<void>;
  isOwner(projectId: number, userId: number): Promise<boolean>;
  isCollaborator(projectId: number, userId: number): Promise<boolean>;
  hasAccess(projectId: number, userId: number): Promise<boolean>;
  addCollaborator(projectId: number, userId: number): Promise<void>;
  removeCollaborator(projectId: number, userId: number): Promise<void>;
  getCollaborators(projectId: number): Promise<Array<{ id: number; name: string; email: string; addedAt: Date }>>;
}