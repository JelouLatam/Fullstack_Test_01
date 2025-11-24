import { Request, Response } from 'express';
import { ProjectService } from '@features/projects/services/project.service';

export class DeleteProjectController {
  constructor(private projectService: ProjectService) { }

  async handle(req: Request, res: Response): Promise<void> {
    const projectId = Number(req.params.id);
    await this.projectService.deleteProject(projectId, req.user!.id);

    res.status(204).send();
  }
}