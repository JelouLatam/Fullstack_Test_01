import { Request, Response } from 'express';
import { ProjectService } from '@features/projects/services/project.service';

export class ListProjectsController {
  constructor(private projectService: ProjectService) { }

  async handle(req: Request, res: Response): Promise<void> {
    const { page = 1, limit = 10 } = req.query;
    const result = await this.projectService.listProjects(
      req.user.id,
      Number(page),
      Number(limit)
    );

    res.json({
      status: 'success',
      data: result,
    });
  }
}