import { ITaskRepository, TaskWithAssignee } from '@shared/repositories/task.repository.interface';
import { IProjectRepository } from '@shared/repositories/project.repository.interface';
import { CreateTaskDto, UpdateTaskDto, FilterTasksDto } from '@features/tasks/schemas';
import { NotFoundException, ForbiddenException, BadRequestException } from '@shared/exceptions';

export class TaskService {
  constructor(
    private taskRepository: ITaskRepository,
    private projectRepository: IProjectRepository,
  ) {}

  async listTasks(filters: FilterTasksDto, userId: number): Promise<TaskWithAssignee[]> {
    if (filters.projectId) {
      const hasAccess = await this.projectRepository.hasAccess(filters.projectId, userId);
      if (!hasAccess) {
        throw new ForbiddenException('You do not have access to this project');
      }
    }

    return this.taskRepository.findByFilters(filters);
  }

  async getTaskById(taskId: number, userId: number): Promise<TaskWithAssignee> {
    const task = await this.taskRepository.findById(taskId);
    
    if (!task) {
      throw new NotFoundException('Task');
    }

    const hasAccess = await this.projectRepository.hasAccess(task.projectId, userId);
    if (!hasAccess) {
      throw new ForbiddenException('You do not have access to this task');
    }

    return task;
  }

  async createTask(dto: CreateTaskDto, userId: number): Promise<TaskWithAssignee> {
    const hasAccess = await this.projectRepository.hasAccess(dto.projectId, userId);
    if (!hasAccess) {
      throw new ForbiddenException('You do not have access to this project');
    }

    if (dto.assignedTo) {
      const canAssign = await this.projectRepository.hasAccess(dto.projectId, dto.assignedTo);
      if (!canAssign) {
        throw new BadRequestException('Cannot assign task to user not in project');
      }
    }

    const task = await this.taskRepository.create({
      projectId: dto.projectId,
      title: dto.title,
      description: dto.description || null,
      status: dto.status || 'pendiente',
      priority: dto.priority || 'media',
      assignedTo: dto.assignedTo || null,
    });

    return this.taskRepository.findById(task.id) as Promise<TaskWithAssignee>;
  }

  async updateTask(taskId: number, dto: UpdateTaskDto, userId: number): Promise<TaskWithAssignee> {
    const task = await this.taskRepository.findById(taskId);
    
    if (!task) {
      throw new NotFoundException('Task');
    }

    const hasAccess = await this.projectRepository.hasAccess(task.projectId, userId);
    if (!hasAccess) {
      throw new ForbiddenException('You do not have access to this task');
    }

    if (dto.assignedTo !== undefined) {
      if (dto.assignedTo !== null) {
        const canAssign = await this.projectRepository.hasAccess(task.projectId, dto.assignedTo);
        if (!canAssign) {
          throw new BadRequestException('Cannot assign task to user not in project');
        }
      }
    }

    await this.taskRepository.update(taskId, dto);
    return this.taskRepository.findById(taskId) as Promise<TaskWithAssignee>;
  }

  async deleteTask(taskId: number, userId: number): Promise<void> {
    const task = await this.taskRepository.findById(taskId);
    
    if (!task) {
      throw new NotFoundException('Task');
    }

    const hasAccess = await this.projectRepository.hasAccess(task.projectId, userId);
    if (!hasAccess) {
      throw new ForbiddenException('You do not have access to this task');
    }

    await this.taskRepository.delete(taskId);
  }
}