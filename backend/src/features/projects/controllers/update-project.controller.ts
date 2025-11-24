import { Request, Response } from 'express';
import { ProjectService } from '@features/projects/services/project.service';

export class UpdateProjectController {
  constructor(private projectService: ProjectService) {}

  async handle(req: Request, res: Response): Promise<void> {
    const projectId = Number(req.params.id);
    const project = await this.projectService.updateProject(projectId, req.body, req.user!.id);

    res.json({
      status: 'success',
      data: { project },
    });
  }
}