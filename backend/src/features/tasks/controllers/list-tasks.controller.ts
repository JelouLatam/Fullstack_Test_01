import { Request, Response } from 'express';
import { TaskService } from '@features/tasks/services/task.service';
import { FilterTasksDto } from '@features/tasks/schemas';

export class ListTasksController {
  constructor(private taskService: TaskService) { }

  async handle(req: Request, res: Response): Promise<void> {
    const filters = {
      projectId: req.query.projectId ? Number(req.query.projectId) : undefined,
      status: req.query.status as string | undefined,
      priority: req.query.priority as string | undefined,
      assignedTo: req.query.assignedTo ? Number(req.query.assignedTo) : undefined,
    } as FilterTasksDto;

    const tasks = await this.taskService.listTasks(filters, req.user!.id);

    res.json({
      status: 'success',
      data: { tasks },
    });
  }
}