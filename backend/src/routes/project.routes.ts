import { Router } from "express";
import * as projects from "../controllers/project.controller";
import * as tasks from "../controllers/task.controller";
import { authenticate } from "../middlewares/authenticate";
import { validate } from "../middlewares/validate";
import { addMemberSchema, projectQuerySchema, projectSchema, projectUpdateSchema } from "../schemas/project.schema";
import { taskCreateSchema, taskQuerySchema, taskUpdateSchema } from "../schemas/task.schema";

export const projectRouter = Router();
projectRouter.use(authenticate); // todo lo de aquí exige sesión

projectRouter.get("/dashboard", projects.dashboard);

projectRouter.route("/").get(validate(projectQuerySchema, "query"), projects.list).post(validate(projectSchema), projects.create);
projectRouter
  .route("/:projectId")
  .get(projects.get)
  .patch(validate(projectUpdateSchema), projects.update)
  .delete(projects.remove);
projectRouter.get("/:projectId/stats", projects.stats);

projectRouter.post("/:projectId/members", validate(addMemberSchema), projects.addMember);
projectRouter.delete("/:projectId/members/:userId", projects.removeMember);

projectRouter.route("/:projectId/tasks").get(validate(taskQuerySchema, "query"), tasks.list).post(validate(taskCreateSchema), tasks.create);
projectRouter
  .route("/:projectId/tasks/:taskId")
  .get(tasks.get)
  .patch(validate(taskUpdateSchema), tasks.update)
  .delete(tasks.remove);
