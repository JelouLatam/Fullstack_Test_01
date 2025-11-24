import { eq, and, or, sql, desc } from 'drizzle-orm';
import { MySql2Database } from 'drizzle-orm/mysql2';
import { projects, projectCollaborators, tasks, TaskStatus } from '@shared/db/schema';
import { IDashboardRepository, UserStats } from './dashboard.repository.interface';

export class DashboardMysqlRepository implements IDashboardRepository {
  constructor(private db: MySql2Database) { }

  async getUserStats(userId: number): Promise<UserStats> {
    const [totalProjectsResult] = await this.db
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

    const [ownedProjectsResult] = await this.db
      .select({ count: sql<number>`count(*)` })
      .from(projects)
      .where(eq(projects.ownerId, userId));

    const totalProjects = totalProjectsResult?.count || 0;
    const ownedProjects = ownedProjectsResult?.count || 0;
    const collaboratingProjects = totalProjects - ownedProjects;

    const userProjectIds = await this.db
      .selectDistinct({ id: projects.id })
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

    const projectIds = userProjectIds.map(p => p.id);

    let totalTasks = 0;
    let tasksAssignedToUser = 0;
    let tasksByStatus = { pending: 0, inProgress: 0, done: 0 };

    if (projectIds.length > 0) {
      const [totalTasksResult] = await this.db
        .select({ count: sql<number>`count(*)` })
        .from(tasks)
        .where(sql`${tasks.projectId} IN (${sql.join(projectIds.map(id => sql`${id}`), sql`, `)})`);

      totalTasks = totalTasksResult?.count || 0;

      const statusCounts = await this.db
        .select({
          status: tasks.status,
          count: sql<number>`count(*)`,
        })
        .from(tasks)
        .where(sql`${tasks.projectId} IN (${sql.join(projectIds.map(id => sql`${id}`), sql`, `)})`)
        .groupBy(tasks.status);

      statusCounts.forEach(row => {
        if (row.status === TaskStatus.PENDING) tasksByStatus.pending = row.count;
        else if (row.status === TaskStatus.IN_PROGRESS) tasksByStatus.inProgress = row.count;
        else if (row.status === TaskStatus.DONE) tasksByStatus.done = row.count;
      });

      const [assignedResult] = await this.db
        .select({ count: sql<number>`count(*)` })
        .from(tasks)
        .where(
          and(
            sql`${tasks.projectId} IN (${sql.join(projectIds.map(id => sql`${id}`), sql`, `)})`,
            eq(tasks.assignedTo, userId)
          )
        );

      tasksAssignedToUser = assignedResult?.count || 0;
    }

    const recentProjects = await this.db
      .select({
        id: projects.id,
        name: projects.name,
        createdAt: projects.createdAt,
      })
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
      )
      .orderBy(desc(projects.createdAt))
      .limit(5);

    let recentTasks: Array<{ id: number; title: string; status: string; createdAt: Date }> = [];

    if (projectIds.length > 0) {
      recentTasks = await this.db
        .select({
          id: tasks.id,
          title: tasks.title,
          status: tasks.status,
          createdAt: tasks.createdAt,
        })
        .from(tasks)
        .where(sql`${tasks.projectId} IN (${sql.join(projectIds.map(id => sql`${id}`), sql`, `)})`)
        .orderBy(desc(tasks.createdAt))
        .limit(5);
    }

    return {
      totalProjects,
      ownedProjects,
      collaboratingProjects,
      totalTasks,
      tasksByStatus,
      tasksAssignedToUser,
      recentActivity: {
        recentProjects,
        recentTasks,
      },
    };
  }
}