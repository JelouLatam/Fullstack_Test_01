import { Request, Response } from 'express';
import { TaskService } from '../services/task.service';
import { CreateTaskDto, UpdateTaskDto, TaskFiltersDto } from '../dto/task.dto';

export class TaskController {
  // Crear tarea
  static async createTask(req: Request, res: Response) {
    try {
      const projectId = req.params.projectId;
      const taskData: CreateTaskDto = req.body;
      const userId = (req as any).userId;

      if (!taskData.title) {
        return res.status(400).json({ error: 'Task title is required' });
      }

      const task = await TaskService.createTask(projectId, taskData, userId);
      res.status(201).json({ message: 'Task created successfully', task });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
      res.status(400).json({ error: errorMessage });
    }
  }

  // Obtener tareas con filtros
  static async getTasks(req: Request, res: Response) {
    try {
      const userId = (req as any).userId;
      const filters: TaskFiltersDto = {
        status: req.query.status as string,
        priority: req.query.priority as string,
        assigneeId: req.query.assigneeId as string,
        projectId: req.query.projectId as string
      };

      const tasks = await TaskService.getTasks(filters, userId);
      res.status(200).json({ tasks });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
      res.status(500).json({ error: errorMessage });
    }
  }

  // Obtener tarea por ID
  static async getTaskById(req: Request, res: Response) {
    try {
      const taskId = req.params.id;
      const userId = (req as any).userId;

      const task = await TaskService.getTaskById(taskId, userId);
      res.status(200).json({ task });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
      res.status(404).json({ error: errorMessage });
    }
  }

  // Actualizar tarea
  static async updateTask(req: Request, res: Response) {
    try {
      const taskId = req.params.id;
      const updateData: UpdateTaskDto = req.body;
      const userId = (req as any).userId;

      const task = await TaskService.updateTask(taskId, updateData, userId);
      res.status(200).json({ message: 'Task updated successfully', task });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
      res.status(400).json({ error: errorMessage });
    }
  }

  // Eliminar tarea
  static async deleteTask(req: Request, res: Response) {
    try {
      const taskId = req.params.id;
      const userId = (req as any).userId;

      await TaskService.deleteTask(taskId, userId);
      res.status(200).json({ message: 'Task deleted successfully' });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
      res.status(400).json({ error: errorMessage });
    }
  }

  // Obtener estadísticas de tareas
  static async getTaskStats(req: Request, res: Response) {
    try {
      const userId = (req as any).userId;
      const stats = await TaskService.getTaskStats(userId);
      res.status(200).json({ stats });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
      res.status(500).json({ error: errorMessage });
    }
  }
}
