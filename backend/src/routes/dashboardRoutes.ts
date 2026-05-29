import { Router } from "express";
import { getStats } from "../controllers/dashboardController";
import { authenticateToken } from "../middleware/auth";

const router = Router();

router.use(authenticateToken);

/**
 * @route   GET /api/dashboard/stats
 * @desc    Obtiene estadísticas del dashboard del usuario
 * @access  Private
 */
router.get("/stats", getStats);

export default router;
