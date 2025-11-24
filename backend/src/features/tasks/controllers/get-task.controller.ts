import { Request, Response } from 'express';
import { TaskService } from '@features/tasks/services/task.service';

export class GetTaskController {
  constructor(private taskService: TaskService) {}

  async handle(req: Request, res: Response): Promise<void> {
    const taskId = Number(req.params.id);
    const task = await this.taskService.getTaskById(taskId, req.user!.id);

    res.json({
      status: 'success',
      data: { task },
    });
  }
}