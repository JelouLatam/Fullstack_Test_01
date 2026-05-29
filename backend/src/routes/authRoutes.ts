import { Router } from "express";
import { body } from "express-validator";
import { register, login, getMe } from "../controllers/authController";
import { authenticateToken } from "../middleware/auth";
import { validateRequest } from "../middleware/validate";
import { loginLimiter, registerLimiter } from "../middleware/rateLimiter";

const router = Router();

const registerValidation = [
  body("email").isEmail().withMessage("Email inválido").normalizeEmail(),
  body("password")
    .isLength({ min: 8, max: 128 })
    .withMessage("La contraseña debe tener entre 8 y 128 caracteres")
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])(?=.*[!@#$%^&*(),.?":{}|<>])/)
    .withMessage(
      "La contraseña debe contener al menos una minúscula, una mayúscula, un número y un carácter especial"
    ),
  body("name")
    .trim()
    .isLength({ min: 2, max: 255 })
    .withMessage("El nombre debe tener entre 2 y 255 caracteres"),
];

const loginValidation = [
  body("email").isEmail().withMessage("Email inválido").normalizeEmail(),
  body("password").notEmpty().withMessage("La contraseña es requerida"),
];

/**
 * @route   POST /api/auth/register
 * @desc    Registra un nuevo usuario
 * @access  Public
 */
router.post(
  "/register",
  registerLimiter,
  registerValidation,
  validateRequest,
  register
);

/**
 * @route   POST /api/auth/login
 * @desc    Inicia sesión
 * @access  Public
 */
router.post("/login", loginLimiter, loginValidation, validateRequest, login);

/**
 * @route   GET /api/auth/me
 * @desc    Obtiene el perfil del usuario autenticado
 * @access  Private
 */
router.get("/me", authenticateToken, getMe);

export default router;
