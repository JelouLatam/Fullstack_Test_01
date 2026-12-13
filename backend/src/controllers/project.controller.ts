import { validated } from "../middlewares/validate";
import type { AddMemberInput, ProjectInput, ProjectQuery, ProjectUpdateInput } from "../schemas/project.schema";
import * as projectService from "../services/project.service";
import * as statsService from "../services/stats.service";
import { asyncHandler } from "../utils/asyncHandler";
import { currentUserId, parseId } from "../utils/auth";

export const create = asyncHandler(async (req, res) => {
  res.status(201).json(await projectService.createProject(currentUserId(req), validated<ProjectInput>(req)));
});
export const list = asyncHandler(async (req, res) => {
  res.json(await projectService.listProjects(currentUserId(req), validated<ProjectQuery>(req)));
});
export const get = asyncHandler(async (req, res) => {
  res.json(await projectService.getProject(currentUserId(req), parseId(req.params.projectId, "projectId")));
});
export const update = asyncHandler(async (req, res) => {
  res.json(await projectService.updateProject(currentUserId(req), parseId(req.params.projectId, "projectId"), validated<ProjectUpdateInput>(req)));
});
export const remove = asyncHandler(async (req, res) => {
  await projectService.deleteProject(currentUserId(req), parseId(req.params.projectId, "projectId"));
  res.status(204).send();
});
export const addMember = asyncHandler(async (req, res) => {
  res.status(201).json(await projectService.addMember(currentUserId(req), parseId(req.params.projectId, "projectId"), validated<AddMemberInput>(req)));
});
export const removeMember = asyncHandler(async (req, res) => {
  await projectService.removeMember(currentUserId(req), parseId(req.params.projectId, "projectId"), parseId(req.params.userId, "userId"));
  res.status(204).send();
});
export const stats = asyncHandler(async (req, res) => {
  res.json(await statsService.projectStats(currentUserId(req), parseId(req.params.projectId, "projectId")));
});
export const dashboard = asyncHandler(async (req, res) => {
  res.json(await statsService.dashboardStats(currentUserId(req)));
});
