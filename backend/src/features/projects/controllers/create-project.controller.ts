import { Request, Response } from 'express';
import { ProjectService } from '@features/projects/services/project.service';

export class CreateProjectController {
  constructor(private projectService: ProjectService) {}

  async handle(req: Request, res: Response): Promise<void> {
    const project = await this.projectService.createProject(req.body, req.user!.id);

    res.status(201).json({
      status: 'success',
      data: { project },
    });
  }
}