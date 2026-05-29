import { Request, Response } from "express";
import { verifyCode, generateAndSendVerificationCode } from "../services/twoFactorService";
import { completeLoginWith2FA } from "../services/authService";
import { errorHandler } from "../utils/errors";

/**
 * @swagger
 * /api/auth/2fa/verify:
 *   post:
 *     summary: Verifica el código 2FA y completa el login
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - userId
 *               - code
 *             properties:
 *               userId:
 *                 type: string
 *                 format: uuid
 *               code:
 *                 type: string
 *                 pattern: '^[0-9]{6}$'
 *     responses:
 *       200:
 *         description: Código verificado, login completado
 *       400:
 *         description: Código inválido o expirado
 *       404:
 *         description: Usuario no encontrado
 */
export const verifyTwoFactorCode = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { userId, code } = req.body;

    if (!userId || !code) {
      res.status(400).json({
        message: "userId y code son requeridos",
      });
      return;
    }

    // Validar formato del código (6 dígitos)
    if (!/^\d{6}$/.test(code)) {
      res.status(400).json({
        message: "El código debe ser de 6 dígitos",
      });
      return;
    }

    // Verificar código
    const isValid = await verifyCode(userId, code);

    if (!isValid) {
      res.status(400).json({
        message: "Código inválido o expirado",
      });
      return;
    }

    // Código válido, completar login
    const authResponse = await completeLoginWith2FA(userId);

    res.status(200).json({
      message: "Código verificado exitosamente",
      ...authResponse,
    });
  } catch (error) {
    errorHandler(error as Error, res);
  }
};

/**
 * @swagger
 * /api/auth/2fa/resend:
 *   post:
 *     summary: Reenvía el código de verificación 2FA
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - userId
 *             properties:
 *               userId:
 *                 type: string
 *                 format: uuid
 *     responses:
 *       200:
 *         description: Código reenviado exitosamente
 *       404:
 *         description: Usuario no encontrado
 */
export const resendTwoFactorCode = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { userId } = req.body;

    if (!userId) {
      res.status(400).json({
        message: "userId es requerido",
      });
      return;
    }

    // Generar y enviar nuevo código
    await generateAndSendVerificationCode(userId);

    res.status(200).json({
      message: "Código de verificación reenviado a tu email",
    });
  } catch (error) {
    errorHandler(error as Error, res);
  }
};

