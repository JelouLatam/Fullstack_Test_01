import { Request, Response } from 'express';
import { ProjectService } from '@features/projects/services/project.service';

export class RemoveCollaboratorController {
  constructor(private projectService: ProjectService) {}

  async handle(req: Request, res: Response): Promise<void> {
    const projectId = Number(req.params.id);
    const userId = Number(req.params.userId);
    await this.projectService.removeCollaborator(projectId, userId, req.user!.id);

    res.status(204).send();
  }
}