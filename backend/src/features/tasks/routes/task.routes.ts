import { Router } from 'express';
import { asyncHandler } from '@shared/middlewares/asyncHandler.middleware';
import { validate } from '@shared/middlewares/validation.middleware';
import { authenticate } from '@shared/middlewares/auth.middleware';
import { CreateTaskSchema, UpdateTaskSchema } from '../schemas';
import { ListTasksController } from '../controllers/list-tasks.controller';
import { GetTaskController } from '../controllers/get-task.controller';
import { CreateTaskController } from '../controllers/create-task.controller';
import { UpdateTaskController } from '../controllers/update-task.controller';
import { DeleteTaskController } from '../controllers/delete-task.controller';
import { container } from '@/config/container';

const router: Router = Router();

const listTasksController = container.resolve<ListTasksController>('listTasksController');
const getTaskController = container.resolve<GetTaskController>('getTaskController');
const createTaskController = container.resolve<CreateTaskController>('createTaskController');
const updateTaskController = container.resolve<UpdateTaskController>('updateTaskController');
const deleteTaskController = container.resolve<DeleteTaskController>('deleteTaskController');

router.use(authenticate);

router.get('/', asyncHandler(listTasksController.handle.bind(listTasksController)));
router.get('/:id', asyncHandler(getTaskController.handle.bind(getTaskController)));
router.post('/', validate(CreateTaskSchema), asyncHandler(createTaskController.handle.bind(createTaskController)));
router.patch('/:id', validate(UpdateTaskSchema), asyncHandler(updateTaskController.handle.bind(updateTaskController)));
router.delete('/:id', asyncHandler(deleteTaskController.handle.bind(deleteTaskController)));

export { router as taskRoutes };