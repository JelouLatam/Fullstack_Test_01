import { Router } from "express";
import { body } from "express-validator";
import {
  verifyTwoFactorCode,
  resendTwoFactorCode,
} from "../controllers/twoFactorController";
import { validateRequest } from "../middleware/validate";
import { twoFactorLimiter, loginLimiter } from "../middleware/rateLimiter";

const router = Router();

const verifyCodeValidation = [
  body("userId").isUUID().withMessage("userId debe ser un UUID válido"),
  body("code")
    .isLength({ min: 6, max: 6 })
    .withMessage("El código debe tener 6 dígitos")
    .matches(/^\d{6}$/)
    .withMessage("El código debe contener solo números"),
];

const resendCodeValidation = [
  body("userId").isUUID().withMessage("userId debe ser un UUID válido"),
];

/**
 * @route   POST /api/auth/2fa/verify
 * @desc    Verifica el código 2FA y completa el login
 * @access  Public
 */
router.post(
  "/verify",
  twoFactorLimiter, // Rate limiter específico para 2FA
  verifyCodeValidation,
  validateRequest,
  verifyTwoFactorCode
);

/**
 * @route   POST /api/auth/2fa/resend
 * @desc    Reenvía el código de verificación 2FA
 * @access  Public
 */
router.post(
  "/resend",
  loginLimiter, // Usar loginLimiter para reenvío (menos estricto)
  resendCodeValidation,
  validateRequest,
  resendTwoFactorCode
);

export default router;
