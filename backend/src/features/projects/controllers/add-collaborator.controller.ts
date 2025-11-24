import { Request, Response } from 'express';
import { ProjectService } from '@features/projects/services/project.service';

export class AddCollaboratorController {
  constructor(private projectService: ProjectService) {}

  async handle(req: Request, res: Response): Promise<void> {
    const projectId = Number(req.params.id);
    await this.projectService.addCollaborator(projectId, req.body.userId, req.user!.id);

    res.status(201).json({
      status: 'success',
      message: 'Collaborator added successfully',
    });
  }
}