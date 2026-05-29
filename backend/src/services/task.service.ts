import { AppDataSource } from '../config/database';
import { Task, TaskStatus, TaskPriority } from '../entities/Task';
import { Project } from '../entities/Project';
import { User } from '../entities/User';
import { CreateTaskDto, UpdateTaskDto, TaskFiltersDto } from '../dto/task.dto';

const taskRepository = AppDataSource.getRepository(Task);
const projectRepository = AppDataSource.getRepository(Project);
const userRepository = AppDataSource.getRepository(User);

export class TaskService {
  // Crear nueva tarea
  static async createTask(projectId: string, taskData: CreateTaskDto, userId: string): Promise<Task> {
    const project = await projectRepository.findOne({
      where: { id: projectId },
      relations: ['owner', 'collaborators']
    });

    if (!project) {
      throw new Error('Project not found');
    }

    // Verificar que el usuario tiene acceso al proyecto
    const isOwner = project.ownerId === userId;
    const isCollaborator = project.collaborators.some(collab => collab.id === userId);
    
    if (!isOwner && !isCollaborator) {
      throw new Error('Access denied to project');
    }

    // Verificar asignación si se proporciona assigneeId
    let assignee: User | null = null;
    if (taskData.assigneeId) {
      assignee = await userRepository.findOne({ where: { id: taskData.assigneeId } });
      if (!assignee) {
        throw new Error('Assignee not found');
      }
      
      // Verificar que el asignado es owner o colaborador del proyecto
      const isAssigneeOwner = assignee.id === project.ownerId;
      const isAssigneeCollaborator = project.collaborators.some(collab => collab.id === assignee!.id);
      
      if (!isAssigneeOwner && !isAssigneeCollaborator) {
        throw new Error('Assignee must be project owner or collaborator');
      }
    }

    // Crear instancia manualmente
    const task = new Task();
    task.title = taskData.title;
    task.description = taskData.description || null;
    task.project = project;
    task.projectId = projectId;
    task.assignee = assignee;
    task.assigneeId = taskData.assigneeId || null;
    task.status = TaskStatus.PENDING;
    task.priority = (taskData.priority as TaskPriority) || TaskPriority.MEDIUM;
    task.dueDate = taskData.dueDate ? new Date(taskData.dueDate) : null;

    return await taskRepository.save(task);
  }

  // Obtener tareas con filtros
  static async getTasks(filters: TaskFiltersDto, userId: string): Promise<Task[]> {
    try {
      const query = taskRepository
        .createQueryBuilder('task')
        .leftJoinAndSelect('task.project', 'project')
        .leftJoinAndSelect('task.assignee', 'assignee')
        .leftJoinAndSelect('project.owner', 'owner')
        .leftJoinAndSelect('project.collaborators', 'collaborators')
        .where('project.ownerId = :userId OR collaborators.id = :userId', { userId })
        .orderBy('task.createdAt', 'DESC');

      // Aplicar filtros
      if (filters.status) {
        query.andWhere('task.status = :status', { status: filters.status });
      }

      if (filters.priority) {
        query.andWhere('task.priority = :priority', { priority: filters.priority });
      }

      if (filters.assigneeId) {
        query.andWhere('task.assigneeId = :assigneeId', { assigneeId: filters.assigneeId });
      }

      if (filters.projectId) {
        query.andWhere('task.projectId = :projectId', { projectId: filters.projectId });
      }

      const tasks = await query.getMany();
      return tasks;
    } catch (error) {
      console.error('Error getting tasks:', error);
      return [];
    }
  }

  // Obtener tarea por ID
  static async getTaskById(taskId: string, userId: string): Promise<Task> {
    const task = await taskRepository.findOne({
      where: { id: taskId },
      relations: ['project', 'project.owner', 'project.collaborators', 'assignee']
    });

    if (!task) {
      throw new Error('Task not found');
    }

    // Verificar que el usuario tiene acceso al proyecto de la tarea
    const isOwner = task.project.ownerId === userId;
    const isCollaborator = task.project.collaborators.some(collab => collab.id === userId);
    
    if (!isOwner && !isCollaborator) {
      throw new Error('Access denied to task');
    }

    return task;
  }

  // Actualizar tarea
  static async updateTask(taskId: string, updateData: UpdateTaskDto, userId: string): Promise<Task> {
    const task = await taskRepository.findOne({
      where: { id: taskId },
      relations: ['project', 'project.owner', 'project.collaborators', 'assignee']
    });

    if (!task) {
      throw new Error('Task not found');
    }

    // Verificar que el usuario tiene acceso al proyecto
    const isOwner = task.project.ownerId === userId;
    const isCollaborator = task.project.collaborators.some(collab => collab.id === userId);
    
    if (!isOwner && !isCollaborator) {
      throw new Error('Access denied to task');
    }

    // Verificar asignación si se actualiza assigneeId
    if (updateData.assigneeId) {
      const assignee = await userRepository.findOne({ where: { id: updateData.assigneeId } });
      if (!assignee) {
        throw new Error('Assignee not found');
      }
      
      // Verificar que el nuevo asignado es owner o colaborador del proyecto
      const isAssigneeOwner = assignee.id === task.project.ownerId;
      const isAssigneeCollaborator = task.project.collaborators.some(collab => collab.id === assignee.id);
      
      if (!isAssigneeOwner && !isAssigneeCollaborator) {
        throw new Error('Assignee must be project owner or collaborator');
      }

      task.assignee = assignee;
      task.assigneeId = updateData.assigneeId;
    }

    // Actualizar otros campos
    if (updateData.title !== undefined) task.title = updateData.title;
    if (updateData.description !== undefined) task.description = updateData.description;
    if (updateData.status !== undefined) task.status = updateData.status as TaskStatus;
    if (updateData.priority !== undefined) task.priority = updateData.priority as TaskPriority;
    if (updateData.dueDate !== undefined) {
      task.dueDate = updateData.dueDate ? new Date(updateData.dueDate) : null;
    }

    return await taskRepository.save(task);
  }

  // Eliminar tarea
  static async deleteTask(taskId: string, userId: string): Promise<void> {
    const task = await taskRepository.findOne({
      where: { id: taskId },
      relations: ['project', 'project.owner']
    });

    if (!task) {
      throw new Error('Task not found');
    }

    // Solo el owner del proyecto puede eliminar tareas
    if (task.project.ownerId !== userId) {
      throw new Error('Only project owner can delete tasks');
    }

    await taskRepository.remove(task);
  }

  // Obtener estadísticas de tareas
  static async getTaskStats(userId: string): Promise<any> {
    const tasks = await this.getTasks({}, userId);

    const stats = {
      total: tasks.length,
      byStatus: {
        pending: tasks.filter(t => t.status === TaskStatus.PENDING).length,
        inProgress: tasks.filter(t => t.status === TaskStatus.IN_PROGRESS).length,
        completed: tasks.filter(t => t.status === TaskStatus.COMPLETED).length
      },
      byPriority: {
        low: tasks.filter(t => t.priority === TaskPriority.LOW).length,
        medium: tasks.filter(t => t.priority === TaskPriority.MEDIUM).length,
        high: tasks.filter(t => t.priority === TaskPriority.HIGH).length
      }
    };

    return stats;
  }
}
