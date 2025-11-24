import { createContainer, asClass, asValue, InjectionMode } from 'awilix';
import { db } from './db';
import { logger } from '@shared/utils/logger';

// Shared repositories
import { UserMysqlRepository } from '@shared/repositories/user.repository';
import { ProjectMysqlRepository } from '@shared/repositories/project.repository';
import { TaskMysqlRepository } from '@shared/repositories/task.repository';
import { DashboardMysqlRepository } from '@shared/repositories/dashboard.repository';

// Auth
import { AuthService } from '@features/auth/services/auth.service';
import { RegisterController } from '@features/auth/controllers/register.controller';
import { LoginController } from '@features/auth/controllers/login.controller';
import { GetProfileController } from '@features/auth/controllers/get-profile.controller';

// Projects
import { ProjectService } from '@features/projects/services/project.service';
import { ListProjectsController } from '@features/projects/controllers/list-projects.controller';
import { GetProjectController } from '@features/projects/controllers/get-project.controller';
import { CreateProjectController } from '@features/projects/controllers/create-project.controller';
import { UpdateProjectController } from '@features/projects/controllers/update-project.controller';
import { DeleteProjectController } from '@features/projects/controllers/delete-project.controller';
import { AddCollaboratorController } from '@features/projects/controllers/add-collaborator.controller';
import { RemoveCollaboratorController } from '@features/projects/controllers/remove-collaborator.controller';
import { GetCollaboratorsController } from '@features/projects/controllers/get-collaborators.controller';

// Tasks
import { TaskService } from '@features/tasks/services/task.service';
import { ListTasksController } from '@features/tasks/controllers/list-tasks.controller';
import { GetTaskController } from '@features/tasks/controllers/get-task.controller';
import { CreateTaskController } from '@features/tasks/controllers/create-task.controller';
import { UpdateTaskController } from '@features/tasks/controllers/update-task.controller';
import { DeleteTaskController } from '@features/tasks/controllers/delete-task.controller';

// Dashboard
import { DashboardService } from '@features/dashboard/services/dashboard.service';
import { GetDashboardController } from '@features/dashboard/controllers/get-dashboard.controller';

export const container = createContainer({
  injectionMode: InjectionMode.CLASSIC,
});

container.register({
  db: asValue(db),
  logger: asValue(logger),

  userRepository: asClass(UserMysqlRepository).singleton(),
  projectRepository: asClass(ProjectMysqlRepository).singleton(),
  taskRepository: asClass(TaskMysqlRepository).singleton(),
  dashboardRepository: asClass(DashboardMysqlRepository).singleton(),

  authService: asClass(AuthService).scoped(),
  registerController: asClass(RegisterController).scoped(),
  loginController: asClass(LoginController).scoped(),
  getProfileController: asClass(GetProfileController).scoped(),

  projectService: asClass(ProjectService).scoped(),
  listProjectsController: asClass(ListProjectsController).scoped(),
  getProjectController: asClass(GetProjectController).scoped(),
  createProjectController: asClass(CreateProjectController).scoped(),
  updateProjectController: asClass(UpdateProjectController).scoped(),
  deleteProjectController: asClass(DeleteProjectController).scoped(),
  addCollaboratorController: asClass(AddCollaboratorController).scoped(),
  removeCollaboratorController: asClass(RemoveCollaboratorController).scoped(),
  getCollaboratorsController: asClass(GetCollaboratorsController).scoped(),

  taskService: asClass(TaskService).scoped(),
  listTasksController: asClass(ListTasksController).scoped(),
  getTaskController: asClass(GetTaskController).scoped(),
  createTaskController: asClass(CreateTaskController).scoped(),
  updateTaskController: asClass(UpdateTaskController).scoped(),
  deleteTaskController: asClass(DeleteTaskController).scoped(),

  dashboardService: asClass(DashboardService).scoped(),
  getDashboardController: asClass(GetDashboardController).scoped(),
});

export type AppContainer = typeof container;