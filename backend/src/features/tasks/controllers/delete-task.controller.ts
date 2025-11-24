import { Request, Response } from 'express';
import { TaskService } from '../services/task.service';

export class DeleteTaskController {
  constructor(private taskService: TaskService) { }

  async handle(req: Request, res: Response): Promise<void> {
    const taskId = Number(req.params.id);
    await this.taskService.deleteTask(taskId, req.user!.id);

    res.status(204).send();
  }
}