import { Request, Response } from "express";
import { ProjectService } from "./project.service";
import { createProjectSchema, updateProjectSchema } from "./project.validation";
import { apiResponse } from "../../utils/apiRespose";
import { ProjectStatsService } from "./project.stats.service";

const service = new ProjectService();
const statsService = new ProjectStatsService();

export class ProjectController {
  async create(req: Request, res: Response) {
    try {
      const data = createProjectSchema.parse(req.body);
      const project = await service.create(data, req.user!.id);

      return res.json(apiResponse(true, "Project created", project));
    } catch (err: any) {
      return res.status(400).json(apiResponse(false, err.message));
    }
  }

  async findOneById(req: Request, res: Response) {
    try {
      const project = await service.findOneById(req.params.id, req.user!.id);
      return res.json(apiResponse(true, "Project details", project));
    } catch (err: any) {
      return res.status(403).json(apiResponse(false, err.message));
    }
  }

  async update(req: Request, res: Response) {
    try {
      const data = updateProjectSchema.parse(req.body);
      const project = await service.update(req.params.id, data, req.user!.id);

      return res.json(apiResponse(true, "Project updated", project));
    } catch (err: any) {
      return res.status(403).json(apiResponse(false, err.message));
    }
  }

  async delete(req: Request, res: Response) {
    try {
      await service.delete(req.params.id, req.user!.id);
      return res.json(apiResponse(true, "Project deleted"));
    } catch (err: any) {
      return res.status(403).json(apiResponse(false, err.message));
    }
  }

  async getAllProjects(req: Request, res: Response) {
    try {
      const {
        page = 1,
        limit = 10,
        search = "",
        sort = "-createdAt",
        owner,
        collaborator,
      } = req.query;

      const data = await service.getAllProjects({
        page: Number(page),
        limit: Number(limit),
        search: String(search),
        sort: String(sort),
        owner: owner ? String(owner) : undefined,
        collaborator: collaborator ? String(collaborator) : undefined,
      });

      return res.json(apiResponse(true, "Projects retrieved", data));
    } catch (err: any) {
      return res.status(400).json(apiResponse(false, err.message));
    }
  }

  async addCollaborator(req: Request, res: Response) {
    try {
      const { email } = req.body;
      const project = await service.addCollaborator(
        req.params.id,
        req.user!.id,
        email
      );

      return res.json(apiResponse(true, "Collaborator added", project));
    } catch (err: any) {
      return res.status(400).json(apiResponse(false, err.message));
    }
  }

  async removeCollaborator(req: Request, res: Response) {
    try {
      const collaboratorId = req.params.userId;
      const project = await service.removeCollaborator(
        req.params.id,
        req.user!.id,
        collaboratorId
      );

      return res.json(apiResponse(true, "Collaborator removed", project));
    } catch (err: any) {
      return res.status(400).json(apiResponse(false, err.message));
    }
  }

  async stats(req: Request, res: Response) {
    try {
      const result = await statsService.getStats(req.params.id, req.user!.id);

      return res.json(apiResponse(true, "Project stats", result));
    } catch (err: any) {
      return res.status(403).json(apiResponse(false, err.message));
    }
  }
}
