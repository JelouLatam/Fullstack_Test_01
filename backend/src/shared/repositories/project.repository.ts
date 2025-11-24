import { eq, and, or, sql, desc } from 'drizzle-orm';
import { MySql2Database } from 'drizzle-orm/mysql2';
import { projects, users, projectCollaborators, Project, NewProject } from '@shared/db/schema';
import { IProjectRepository, ProjectWithOwner } from './project.repository.interface';
import { NotFoundException } from '@shared/exceptions';

export class ProjectMysqlRepository implements IProjectRepository {
  constructor(private db: MySql2Database) { }

  async findById(id: number): Promise<Project | null> {
    const [project] = await this.db
      .select()
      .from(projects)
      .where(eq(projects.id, id))
      .limit(1);

    return project || null;
  }

  async findByIdWithOwner(id: number, userId?: number): Promise<ProjectWithOwner | null> {
    const query = this.db
      .select({
        id: projects.id,
        name: projects.name,
        description: projects.description,
        ownerId: projects.ownerId,
        createdAt: projects.createdAt,
        updatedAt: projects.updatedAt,
        ownerName: users.name,
        ownerEmail: users.email,
      })
      .from(projects)
      .innerJoin(users, eq(projects.ownerId, users.id))
      .where(eq(projects.id, id))
      .limit(1);

    const [result] = await query;

    if (!result) return null;

    let isCollaborator = false;
    if (userId && userId !== result.ownerId) {
      isCollaborator = await this.isCollaborator(id, userId);
    }

    return { ...result, isCollaborator };
  }

  async findAllByUser(userId: number, limit: number, offset: number): Promise<ProjectWithOwner[]> {
    const results = await this.db
      .select({
        id: projects.id,
        name: projects.name,
        description: projects.description,
        ownerId: projects.ownerId,
        createdAt: projects.createdAt,
        updatedAt: projects.updatedAt,
        ownerName: users.name,
        ownerEmail: users.email,
        isCollaborator: sql<boolean>`${projects.ownerId} != ${userId}`,
      })
      .from(projects)
      .innerJoin(users, eq(projects.ownerId, users.id))
      .leftJoin(
        projectCollaborators,
        and(
          eq(projectCollaborators.projectId, projects.id),
          eq(projectCollaborators.userId, userId)
        )
      )
      .where(
        or(
          eq(projects.ownerId, userId),
          eq(projectCollaborators.userId, userId)
        )
      )
      .orderBy(desc(projects.createdAt))
      .limit(limit)
      .offset(offset);

    return results;
  }

  async countByUser(userId: number): Promise<number> {
    const [result] = await this.db
      .select({ count: sql<number>`count(distinct ${projects.id})` })
      .from(projects)
      .leftJoin(
        projectCollaborators,
        and(
          eq(projectCollaborators.projectId, projects.id),
          eq(projectCollaborators.userId, userId)
        )
      )
      .where(
        or(
          eq(projects.ownerId, userId),
          eq(projectCollaborators.userId, userId)
        )
      );

    return result?.count || 0;
  }

  async create(projectData: Omit<NewProject, 'id' | 'createdAt' | 'updatedAt'>): Promise<Project> {
    const [result] = await this.db.insert(projects).values(projectData);

    const [newProject] = await this.db
      .select()
      .from(projects)
      .where(eq(projects.id, result.insertId))
      .limit(1);

    return newProject!;
  }

  async update(id: number, data: Partial<Omit<Project, 'id' | 'ownerId' | 'createdAt' | 'updatedAt'>>): Promise<Project> {
    await this.db
      .update(projects)
      .set(data)
      .where(eq(projects.id, id));

    const updated = await this.findById(id);
    if (!updated) throw new NotFoundException('Project');

    return updated;
  }

  async delete(id: number): Promise<void> {
    await this.db.delete(projects).where(eq(projects.id, id));
  }

  async isOwner(projectId: number, userId: number): Promise<boolean> {
    const [result] = await this.db
      .select({ ownerId: projects.ownerId })
      .from(projects)
      .where(eq(projects.id, projectId))
      .limit(1);

    return result?.ownerId === userId;
  }

  async isCollaborator(projectId: number, userId: number): Promise<boolean> {
    const [result] = await this.db
      .select()
      .from(projectCollaborators)
      .where(
        and(
          eq(projectCollaborators.projectId, projectId),
          eq(projectCollaborators.userId, userId)
        )
      )
      .limit(1);

    return !!result;
  }

  async hasAccess(projectId: number, userId: number): Promise<boolean> {
    const isOwner = await this.isOwner(projectId, userId);
    if (isOwner) return true;

    return this.isCollaborator(projectId, userId);
  }

  async addCollaborator(projectId: number, userId: number): Promise<void> {
    await this.db.insert(projectCollaborators).values({
      projectId,
      userId,
    });
  }

  async removeCollaborator(projectId: number, userId: number): Promise<void> {
    await this.db
      .delete(projectCollaborators)
      .where(
        and(
          eq(projectCollaborators.projectId, projectId),
          eq(projectCollaborators.userId, userId)
        )
      );
  }

  async getCollaborators(projectId: number): Promise<Array<{ id: number; name: string; email: string; addedAt: Date }>> {
    const results = await this.db
      .select({
        id: users.id,
        name: users.name,
        email: users.email,
        addedAt: projectCollaborators.addedAt,
      })
      .from(projectCollaborators)
      .innerJoin(users, eq(projectCollaborators.userId, users.id))
      .where(eq(projectCollaborators.projectId, projectId));

    return results;
  }
}