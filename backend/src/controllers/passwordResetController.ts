import { Request, Response } from "express";
import {
  requestPasswordReset,
  verifyResetToken,
  resetPassword,
} from "../services/passwordResetService";
import { errorHandler } from "../utils/errors";

/**
 * @swagger
 * /api/auth/password-reset/request:
 *   post:
 *     summary: Solicita un reset de contraseña
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *     responses:
 *       200:
 *         description: Si el email existe, se enviará un link de recuperación
 *       500:
 *         description: Error del servidor
 */
export const requestPasswordResetController = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { email } = req.body;

    if (!email) {
      res.status(400).json({
        message: "El email es requerido",
      });
      return;
    }

    // Por seguridad, siempre retornar el mismo mensaje
    await requestPasswordReset(email);

    res.status(200).json({
      message:
        "Si existe una cuenta con este email, se ha enviado un enlace de recuperación de contraseña.",
    });
  } catch (error) {
    errorHandler(error as Error, res);
  }
};

/**
 * @swagger
 * /api/auth/password-reset/verify:
 *   get:
 *     summary: Verifica si un token de reset es válido
 *     tags: [Auth]
 *     parameters:
 *       - in: query
 *         name: token
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Token válido o inválido
 *       400:
 *         description: Token requerido
 */
export const verifyResetTokenController = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { token } = req.query;

    if (!token || typeof token !== "string") {
      res.status(400).json({
        isValid: false,
        message: "El token es requerido",
      });
      return;
    }

    const result = await verifyResetToken(token);

    if (result.isValid) {
      res.status(200).json({
        isValid: true,
        message: "Token válido",
        userId: result.userId,
        email: result.email,
      });
    } else {
      res.status(400).json({
        isValid: false,
        message: result.message,
      });
    }
  } catch (error) {
    errorHandler(error as Error, res);
  }
};

/**
 * @swagger
 * /api/auth/password-reset/reset:
 *   post:
 *     summary: Resetea la contraseña usando un token válido
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - token
 *               - password
 *             properties:
 *               token:
 *                 type: string
 *               password:
 *                 type: string
 *                 minLength: 8
 *     responses:
 *       200:
 *         description: Contraseña reseteada exitosamente
 *       400:
 *         description: Token inválido o contraseña no válida
 */
export const resetPasswordController = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { token, password } = req.body;

    if (!token || !password) {
      res.status(400).json({
        message: "Token y contraseña son requeridos",
      });
      return;
    }

    await resetPassword(token, password);

    res.status(200).json({
      message:
        "Tu contraseña ha sido restablecida exitosamente. Ahora puedes iniciar sesión con tu nueva contraseña.",
    });
  } catch (error) {
    errorHandler(error as Error, res);
  }
};

