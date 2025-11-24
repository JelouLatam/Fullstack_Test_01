import { Request, Response } from 'express';
import { TaskService } from '../services/task.service';

export class UpdateTaskController {
  constructor(private taskService: TaskService) {}

  async handle(req: Request, res: Response): Promise<void> {
    const taskId = Number(req.params.id);
    const task = await this.taskService.updateTask(taskId, req.body, req.user!.id);

    res.json({
      status: 'success',
      data: { task },
    });
  }
}