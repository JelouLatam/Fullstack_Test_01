import { Request, Response } from "express";
import { TaskService } from "./task.service";
import { apiResponse } from "../../utils/apiRespose";
import { createTaskSchema, updateTaskSchema } from "./task.validation";

const service = new TaskService();

export class TaskController {
  async create(req: Request, res: Response) {
    try {
      const data = createTaskSchema.parse(req.body);
      const task = await service.create(data, req.user!.id);
      return res.json(apiResponse(true, "Task created", task));
    } catch (err: any) {
      return res.status(400).json(apiResponse(false, err.message));
    }
  }

  async getAll(req: Request, res: Response) {
    try {
      const filters = req.query;
      const { projectId } = req.params;

      const tasks = await service.getAll(projectId, filters, req.user!.id);
      return res.json(apiResponse(true, "Tasks filtered", tasks));
    } catch (err: any) {
      return res.status(400).json(apiResponse(false, err.message));
    }
  }

  async getById(req: Request, res: Response) {
    try {
      const task = await service.getById(req.params.taskId, req.user!.id);
      return res.json(apiResponse(true, "Task details", task));
    } catch (err: any) {
      return res.status(403).json(apiResponse(false, err.message));
    }
  }

  async update(req: Request, res: Response) {
    try {
      const data = updateTaskSchema.parse(req.body);
      const task = await service.update(req.params.taskId, data, req.user!.id);

      return res.json(apiResponse(true, "Task updated", task));
    } catch (err: any) {
      return res.status(403).json(apiResponse(false, err.message));
    }
  }

  async delete(req: Request, res: Response) {
    try {
      await service.delete(req.params.taskId, req.user!.id);
      return res.json(apiResponse(true, "Task deleted"));
    } catch (err: any) {
      return res.status(403).json(apiResponse(false, err.message));
    }
  }

  async assign(req: Request, res: Response) {
    try {
      const { userId } = req.body;
      const task = await service.assignTask(
        req.params.taskId,
        userId,
        req.user!.id
      );

      return res.json(apiResponse(true, "Task assigned", task));
    } catch (err: any) {
      return res.status(400).json(apiResponse(false, err.message));
    }
  }
}
