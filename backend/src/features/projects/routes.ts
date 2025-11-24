import { Router } from 'express';
import { asyncHandler } from '@shared/middlewares/asyncHandler.middleware';
import { validate } from '@shared/middlewares/validation.middleware';
import { authenticate } from '@shared/middlewares/auth.middleware';
import { CreateProjectSchema, UpdateProjectSchema, AddCollaboratorSchema } from './schemas';
import { ListProjectsController } from './controllers/list-projects.controller';
import { GetProjectController } from './controllers/get-project.controller';
import { CreateProjectController } from './controllers/create-project.controller';
import { UpdateProjectController } from './controllers/update-project.controller';
import { DeleteProjectController } from './controllers/delete-project.controller';
import { AddCollaboratorController } from './controllers/add-collaborator.controller';
import { RemoveCollaboratorController } from './controllers/remove-collaborator.controller';
import { GetCollaboratorsController } from './controllers/get-collaborators.controller';
import { container } from '@/config/container';

const router: Router = Router();

const listProjectsController = container.resolve<ListProjectsController>('listProjectsController');
const getProjectController = container.resolve<GetProjectController>('getProjectController');
const createProjectController = container.resolve<CreateProjectController>('createProjectController');
const updateProjectController = container.resolve<UpdateProjectController>('updateProjectController');
const deleteProjectController = container.resolve<DeleteProjectController>('deleteProjectController');
const addCollaboratorController = container.resolve<AddCollaboratorController>('addCollaboratorController');
const removeCollaboratorController = container.resolve<RemoveCollaboratorController>('removeCollaboratorController');
const getCollaboratorsController = container.resolve<GetCollaboratorsController>('getCollaboratorsController');

router.use(authenticate);

router.get('/', asyncHandler(listProjectsController.handle.bind(listProjectsController)));
router.get('/:id', asyncHandler(getProjectController.handle.bind(getProjectController)));
router.post('/', validate(CreateProjectSchema), asyncHandler(createProjectController.handle.bind(createProjectController)));
router.patch('/:id', validate(UpdateProjectSchema), asyncHandler(updateProjectController.handle.bind(updateProjectController)));
router.delete('/:id', asyncHandler(deleteProjectController.handle.bind(deleteProjectController)));

router.get('/:id/collaborators', asyncHandler(getCollaboratorsController.handle.bind(getCollaboratorsController)));
router.post('/:id/collaborators', validate(AddCollaboratorSchema), asyncHandler(addCollaboratorController.handle.bind(addCollaboratorController)));
router.delete('/:id/collaborators/:userId', asyncHandler(removeCollaboratorController.handle.bind(removeCollaboratorController)));

export { router as projectRoutes };