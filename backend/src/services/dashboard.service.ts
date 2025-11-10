import { AppDataSource } from '../config/database';
import { Project } from '../entities/Project';
import { Task, TaskStatus } from '../entities/Task';
import { User } from '../entities/User';

const projectRepository = AppDataSource.getRepository(Project);
const taskRepository = AppDataSource.getRepository(Task);
const userRepository = AppDataSource.getRepository(User);

export class DashboardService {
  // Obtener estadísticas del dashboard
  static async getDashboardStats(userId: string): Promise<any> {
    const user = await userRepository.findOne({ where: { id: userId } });
    if (!user) {
      throw new Error('User not found');
    }

    // Obtener proyectos del usuario
    const projects = await projectRepository.find({
      where: [
        { ownerId: userId },
        { collaborators: { id: userId } }
      ],
      relations: ['tasks']
    });

    // Obtener todas las tareas del usuario
    const tasks = await taskRepository
      .createQueryBuilder('task')
      .leftJoinAndSelect('task.project', 'project')
      .leftJoinAndSelect('project.owner', 'owner')
      .leftJoinAndSelect('project.collaborators', 'collaborators')
      .where('project.ownerId = :userId OR collaborators.id = :userId', { userId })
      .getMany();

    // Calcular estadísticas
    const totalProjects = projects.length;
    const totalTasks = tasks.length;
    
    const tasksByStatus = {
      pending: tasks.filter(t => t.status === TaskStatus.PENDING).length,
      inProgress: tasks.filter(t => t.status === TaskStatus.IN_PROGRESS).length,
      completed: tasks.filter(t => t.status === TaskStatus.COMPLETED).length
    };

    const tasksByPriority = {
      low: tasks.filter(t => t.priority === 'low').length,
      medium: tasks.filter(t => t.priority === 'medium').length,
      high: tasks.filter(t => t.priority === 'high').length
    };

    // Proyectos recientes (últimos 5)
    const recentProjects = projects
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, 5)
      .map(project => ({
        id: project.id,
        name: project.name,
        taskCount: project.tasks.length,
        createdAt: project.createdAt
      }));

    // Tareas recientes (últimas 10)
    const recentTasks = tasks
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, 10)
      .map(task => ({
        id: task.id,
        title: task.title,
        status: task.status,
        priority: task.priority,
        projectName: task.project.name,
        dueDate: task.dueDate,
        createdAt: task.createdAt
      }));

    return {
      user: {
        id: user.id,
        name: user.name,
        email: user.email
      },
      overview: {
        totalProjects,
        totalTasks,
        completedTasks: tasksByStatus.completed,
        pendingTasks: tasksByStatus.pending
      },
      tasks: {
        byStatus: tasksByStatus,
        byPriority: tasksByPriority
      },
      recent: {
        projects: recentProjects,
        tasks: recentTasks
      }
    };
  }
}
