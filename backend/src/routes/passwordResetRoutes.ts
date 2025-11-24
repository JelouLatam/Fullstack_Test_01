import { Router } from "express";
import { body, query } from "express-validator";
import {
  requestPasswordResetController,
  verifyResetTokenController,
  resetPasswordController,
} from "../controllers/passwordResetController";
import { validateRequest } from "../middleware/validate";
import { loginLimiter } from "../middleware/rateLimiter";

const router = Router();

const requestResetValidation = [
  body("email").isEmail().withMessage("Email inválido").normalizeEmail(),
];

const verifyTokenValidation = [
  query("token").notEmpty().withMessage("El token es requerido"),
];

const resetPasswordValidation = [
  body("token").notEmpty().withMessage("El token es requerido"),
  body("password")
    .isLength({ min: 8, max: 128 })
    .withMessage("La contraseña debe tener entre 8 y 128 caracteres")
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])(?=.*[!@#$%^&*(),.?":{}|<>])/)
    .withMessage(
      "La contraseña debe contener al menos una minúscula, una mayúscula, un número y un carácter especial"
    ),
];

/**
 * @route   POST /api/auth/password-reset/request
 * @desc    Solicita un reset de contraseña
 * @access  Public
 */
router.post(
  "/request",
  loginLimiter,
  requestResetValidation,
  validateRequest,
  requestPasswordResetController
);

/**
 * @route   GET /api/auth/password-reset/verify
 * @desc    Verifica si un token de reset es válido
 * @access  Public
 */
router.get(
  "/verify",
  verifyTokenValidation,
  validateRequest,
  verifyResetTokenController
);

/**
 * @route   POST /api/auth/password-reset/reset
 * @desc    Resetea la contraseña usando un token válido
 * @access  Public
 */
router.post(
  "/reset",
  loginLimiter,
  resetPasswordValidation,
  validateRequest,
  resetPasswordController
);

export default router;
