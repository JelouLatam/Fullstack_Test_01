import { validated } from "../middlewares/validate";
import type { TaskCreateInput, TaskQuery, TaskUpdateInput } from "../schemas/task.schema";
import * as taskService from "../services/task.service";
import { asyncHandler } from "../utils/asyncHandler";
import { currentUserId, parseId } from "../utils/auth";

const ids = (req: Parameters<typeof currentUserId>[0]) => ({
  userId: currentUserId(req),
  projectId: parseId(req.params.projectId, "projectId"),
});

export const list = asyncHandler(async (req, res) => {
  const { userId, projectId } = ids(req);
  res.json(await taskService.listTasks(userId, projectId, validated<TaskQuery>(req)));
});
export const create = asyncHandler(async (req, res) => {
  const { userId, projectId } = ids(req);
  res.status(201).json(await taskService.createTask(userId, projectId, validated<TaskCreateInput>(req)));
});
export const get = asyncHandler(async (req, res) => {
  const { userId, projectId } = ids(req);
  res.json(await taskService.getTask(userId, projectId, parseId(req.params.taskId, "taskId")));
});
export const update = asyncHandler(async (req, res) => {
  const { userId, projectId } = ids(req);
  res.json(await taskService.updateTask(userId, projectId, parseId(req.params.taskId, "taskId"), validated<TaskUpdateInput>(req)));
});
export const remove = asyncHandler(async (req, res) => {
  const { userId, projectId } = ids(req);
  await taskService.deleteTask(userId, projectId, parseId(req.params.taskId, "taskId"));
  res.status(204).send();
});
