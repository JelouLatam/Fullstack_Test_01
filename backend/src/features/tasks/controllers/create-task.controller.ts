import { Request, Response } from 'express';
import { TaskService } from '@features/tasks/services/task.service';

export class CreateTaskController {
  constructor(private taskService: TaskService) {}

  async handle(req: Request, res: Response): Promise<void> {
    const task = await this.taskService.createTask(req.body, req.user!.id);

    res.status(201).json({
      status: 'success',
      data: { task },
    });
  }
}