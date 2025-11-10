import { Router } from 'express';
import { ProjectController } from '../controllers/project.controller';
import { authMiddleware } from '../middleware/auth.middleware';

const router = Router();

// Todas las rutas requieren autenticación
router.use(authMiddleware);

// Rutas CRUD básicas
router.post('/', ProjectController.createProject);
router.get('/', ProjectController.getUserProjects);
router.get('/:id', ProjectController.getProjectById);
router.put('/:id', ProjectController.updateProject);
router.delete('/:id', ProjectController.deleteProject);

// Rutas de colaboradores
router.post('/:id/collaborators', ProjectController.addCollaborator);
router.delete('/:id/collaborators/:collaboratorId', ProjectController.removeCollaborator);

export default router;
