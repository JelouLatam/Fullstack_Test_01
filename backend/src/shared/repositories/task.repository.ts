import { eq, and, sql, desc } from 'drizzle-orm';
import { MySql2Database } from 'drizzle-orm/mysql2';
import { tasks, users, Task, NewTask } from '@shared/db/schema';
import { ITaskRepository, TaskWithAssignee, TaskFilters } from './task.repository.interface';
import { NotFoundException } from '@shared/exceptions';

export class TaskMysqlRepository implements ITaskRepository {
  constructor(private db: MySql2Database) { }

  async findById(id: number): Promise<TaskWithAssignee | null> {
    const [result] = await this.db
      .select({
        id: tasks.id,
        projectId: tasks.projectId,
        title: tasks.title,
        description: tasks.description,
        status: tasks.status,
        priority: tasks.priority,
        assignedTo: tasks.assignedTo,
        createdAt: tasks.createdAt,
        updatedAt: tasks.updatedAt,
        assigneeName: users.name,
        assigneeEmail: users.email,
      })
      .from(tasks)
      .leftJoin(users, eq(tasks.assignedTo, users.id))
      .where(eq(tasks.id, id))
      .limit(1);

    return result || null;
  }

  async findByFilters(filters: TaskFilters): Promise<TaskWithAssignee[]> {
    const conditions = [];

    if (filters.projectId) {
      conditions.push(eq(tasks.projectId, filters.projectId));
    }

    if (filters.status) {
      conditions.push(eq(tasks.status, filters.status));
    }

    if (filters.priority) {
      conditions.push(eq(tasks.priority, filters.priority));
    }

    if (filters.assignedTo !== undefined) {
      if (filters.assignedTo === null || filters.assignedTo === 0) {
        conditions.push(sql`${tasks.assignedTo} IS NULL`);
      } else {
        conditions.push(eq(tasks.assignedTo, filters.assignedTo));
      }
    }

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

    const results = await this.db
      .select({
        id: tasks.id,
        projectId: tasks.projectId,
        title: tasks.title,
        description: tasks.description,
        status: tasks.status,
        priority: tasks.priority,
        assignedTo: tasks.assignedTo,
        createdAt: tasks.createdAt,
        updatedAt: tasks.updatedAt,
        assigneeName: users.name,
        assigneeEmail: users.email,
      })
      .from(tasks)
      .leftJoin(users, eq(tasks.assignedTo, users.id))
      .where(whereClause)
      .orderBy(desc(tasks.createdAt));

    return results;
  }

  async create(taskData: Omit<NewTask, 'id' | 'createdAt' | 'updatedAt'>): Promise<Task> {
    const [result] = await this.db.insert(tasks).values(taskData);

    const [newTask] = await this.db
      .select()
      .from(tasks)
      .where(eq(tasks.id, result.insertId))
      .limit(1);

    return newTask!;
  }

  async update(id: number, data: Partial<Omit<Task, 'id' | 'projectId' | 'createdAt' | 'updatedAt'>>): Promise<Task> {
    await this.db
      .update(tasks)
      .set(data)
      .where(eq(tasks.id, id));

    const [updated] = await this.db
      .select()
      .from(tasks)
      .where(eq(tasks.id, id))
      .limit(1);

    if (!updated) throw new NotFoundException('Task');

    return updated;
  }

  async delete(id: number): Promise<void> {
    await this.db.delete(tasks).where(eq(tasks.id, id));
  }

  async countByProject(projectId: number): Promise<number> {
    const [result] = await this.db
      .select({ count: sql<number>`count(*)` })
      .from(tasks)
      .where(eq(tasks.projectId, projectId));

    return result?.count || 0;
  }

  async countByStatus(projectId: number, status: string): Promise<number> {
    const [result] = await this.db
      .select({ count: sql<number>`count(*)` })
      .from(tasks)
      .where(
        and(
          eq(tasks.projectId, projectId),
          eq(tasks.status, status)
        )
      );

    return result?.count || 0;
  }
}