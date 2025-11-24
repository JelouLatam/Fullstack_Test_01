import nodemailer from "nodemailer";
import { getEnvWithDefault } from "../utils/env";
import { logger } from "../utils/logger";
import { EMAIL_CONFIG } from "../config/constants";

/**
 * Creates Nodemailer transporter
 * Uses Gmail SMTP by default (free tier)
 */
const createTransporter = () => {
  const emailUser = getEnvWithDefault("EMAIL_USER", "");
  const emailPassword = getEnvWithDefault("EMAIL_PASSWORD", "");

  if (!emailUser || !emailPassword) {
    logger.warn(
      "EMAIL_USER or EMAIL_PASSWORD not configured. Using test mode."
    );
    return nodemailer.createTransport({
      host: EMAIL_CONFIG.TEST_SMTP.HOST,
      port: EMAIL_CONFIG.TEST_SMTP.PORT,
      secure: EMAIL_CONFIG.TEST_SMTP.SECURE,
      auth: {
        user: EMAIL_CONFIG.TEST_SMTP.USER,
        pass: EMAIL_CONFIG.TEST_SMTP.PASS,
      },
    });
  }

  return nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: emailUser,
      pass: emailPassword,
    },
  });
};

/**
 * Sends 2FA verification code via email
 */
export const sendVerificationCodeEmail = async (
  email: string,
  code: string
): Promise<void> => {
  const transporter = createTransporter();
  const appName = getEnvWithDefault("APP_NAME", EMAIL_CONFIG.DEFAULT_APP_NAME);

  const mailOptions = {
    from: `"${appName}" <${getEnvWithDefault("EMAIL_USER", EMAIL_CONFIG.DEFAULT_FROM)}>`,
    to: email,
    subject: "Tu código de verificación",
    html: `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
        </head>
        <body style="font-family: Arial, sans-serif; line-height: 1.6; color: ${EMAIL_CONFIG.COLORS.TEXT}; max-width: 600px; margin: 0 auto; padding: 20px;">
          <div style="background-color: ${EMAIL_CONFIG.COLORS.BACKGROUND}; padding: 20px; border-radius: 8px; margin-bottom: 20px;">
            <h1 style="color: ${EMAIL_CONFIG.COLORS.PRIMARY}; margin-top: 0;">Código de Verificación</h1>
            <p>Hola,</p>
            <p>Has solicitado iniciar sesión en ${appName}. Usa el siguiente código de verificación para completar tu inicio de sesión:</p>
            <div style="background-color: #ffffff; border: 2px solid ${EMAIL_CONFIG.COLORS.PRIMARY}; border-radius: 8px; padding: 20px; text-align: center; margin: 20px 0;">
              <h2 style="color: ${EMAIL_CONFIG.COLORS.PRIMARY}; font-size: 32px; letter-spacing: 8px; margin: 0; font-family: 'Courier New', monospace;">${code}</h2>
            </div>
            <p style="color: ${EMAIL_CONFIG.COLORS.TEXT_LIGHT}; font-size: 14px;">Este código expirará en breve.</p>
            <p style="color: ${EMAIL_CONFIG.COLORS.TEXT_LIGHT}; font-size: 14px;"><strong>No compartas este código con nadie.</strong> Si no solicitaste este código, ignora este email.</p>
            <hr style="border: none; border-top: 1px solid ${EMAIL_CONFIG.COLORS.BORDER}; margin: 20px 0;">
            <p style="color: ${EMAIL_CONFIG.COLORS.TEXT_MUTED}; font-size: 12px; margin: 0;">Este es un email automático, por favor no respondas.</p>
          </div>
        </body>
      </html>
    `,
    text: `
      Código de Verificación

      Has solicitado iniciar sesión en ${appName}. Usa el siguiente código de verificación para completar tu inicio de sesión:

      ${code}

      Este código expirará en breve.

      No compartas este código con nadie. Si no solicitaste este código, ignora este email.
    `,
  };

  try {
    const info = await transporter.sendMail(mailOptions);
    logger.info(
      { messageId: info.messageId, email },
      "Verification email sent"
    );
  } catch (error) {
    logger.error(
      { err: error as Error, email },
      "Error sending verification email"
    );
    throw new Error("Error al enviar el código de verificación por email");
  }
};

/**
 * Sends password reset link via email
 */
export const sendPasswordResetEmail = async (
  email: string,
  resetLink: string
): Promise<void> => {
  const transporter = createTransporter();
  const appName = getEnvWithDefault("APP_NAME", EMAIL_CONFIG.DEFAULT_APP_NAME);

  const mailOptions = {
    from: `"${appName}" <${getEnvWithDefault("EMAIL_USER", EMAIL_CONFIG.DEFAULT_FROM)}>`,
    to: email,
    subject: "Recuperación de Contraseña",
    html: `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
        </head>
        <body style="font-family: Arial, sans-serif; line-height: 1.6; color: ${EMAIL_CONFIG.COLORS.TEXT}; max-width: 600px; margin: 0 auto; padding: 20px;">
          <div style="background-color: ${EMAIL_CONFIG.COLORS.BACKGROUND}; padding: 20px; border-radius: 8px; margin-bottom: 20px;">
            <h1 style="color: ${EMAIL_CONFIG.COLORS.PRIMARY}; margin-top: 0;">Recuperación de Contraseña</h1>
            <p>Hola,</p>
            <p>Has solicitado restablecer tu contraseña en ${appName}. Haz clic en el siguiente botón para crear una nueva contraseña:</p>
            <div style="text-align: center; margin: 30px 0;">
              <a href="${resetLink}" style="display: inline-block; background-color: ${EMAIL_CONFIG.COLORS.PRIMARY}; color: #ffffff; padding: 12px 30px; text-decoration: none; border-radius: 6px; font-weight: bold; font-size: 16px;">Restablecer Contraseña</a>
            </div>
            <p style="color: ${EMAIL_CONFIG.COLORS.TEXT_LIGHT}; font-size: 14px;">O copia y pega este enlace en tu navegador:</p>
            <p style="color: ${EMAIL_CONFIG.COLORS.PRIMARY}; font-size: 12px; word-break: break-all; background-color: #ffffff; padding: 10px; border-radius: 4px; border: 1px solid ${EMAIL_CONFIG.COLORS.BORDER};">${resetLink}</p>
            <p style="color: ${EMAIL_CONFIG.COLORS.TEXT_LIGHT}; font-size: 14px;">Este enlace expirará en 1 hora.</p>
            <p style="color: ${EMAIL_CONFIG.COLORS.TEXT_LIGHT}; font-size: 14px;"><strong>Si no solicitaste este cambio, ignora este email.</strong> Tu contraseña no será modificada.</p>
            <hr style="border: none; border-top: 1px solid ${EMAIL_CONFIG.COLORS.BORDER}; margin: 20px 0;">
            <p style="color: ${EMAIL_CONFIG.COLORS.TEXT_MUTED}; font-size: 12px; margin: 0;">Este es un email automático, por favor no respondas.</p>
          </div>
        </body>
      </html>
    `,
    text: `
      Recuperación de Contraseña

      Has solicitado restablecer tu contraseña en ${appName}. 

      Haz clic en el siguiente enlace para crear una nueva contraseña:
      ${resetLink}

      Este enlace expirará en 1 hora.

      Si no solicitaste este cambio, ignora este email. Tu contraseña no será modificada.
    `,
  };

  try {
    const info = await transporter.sendMail(mailOptions);
    logger.info(
      { messageId: info.messageId, email },
      "Password reset email sent"
    );
  } catch (error) {
    logger.error(
      { err: error as Error, email },
      "Error sending password reset email"
    );
    throw new Error("Error al enviar el email de recuperación de contraseña");
  }
};

/**
 * Sends confirmation email when password is changed
 */
export const sendPasswordChangeConfirmationEmail = async (
  email: string,
  name: string
): Promise<void> => {
  const transporter = createTransporter();
  const appName = getEnvWithDefault("APP_NAME", EMAIL_CONFIG.DEFAULT_APP_NAME);

  const mailOptions = {
    from: `"${appName}" <${getEnvWithDefault("EMAIL_USER", EMAIL_CONFIG.DEFAULT_FROM)}>`,
    to: email,
    subject: "Contraseña Cambiada Exitosamente",
    html: `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
        </head>
        <body style="font-family: Arial, sans-serif; line-height: 1.6; color: ${EMAIL_CONFIG.COLORS.TEXT}; max-width: 600px; margin: 0 auto; padding: 20px;">
          <div style="background-color: ${EMAIL_CONFIG.COLORS.BACKGROUND}; padding: 20px; border-radius: 8px; margin-bottom: 20px;">
            <h1 style="color: ${EMAIL_CONFIG.COLORS.SUCCESS}; margin-top: 0;">✓ Contraseña Cambiada</h1>
            <p>Hola${name ? ` ${name}` : ""},</p>
            <p>Tu contraseña ha sido cambiada exitosamente en ${appName}.</p>
            <p style="color: ${EMAIL_CONFIG.COLORS.TEXT_LIGHT}; font-size: 14px;">Si no realizaste este cambio, por favor contacta a soporte inmediatamente.</p>
            <hr style="border: none; border-top: 1px solid ${EMAIL_CONFIG.COLORS.BORDER}; margin: 20px 0;">
            <p style="color: ${EMAIL_CONFIG.COLORS.TEXT_MUTED}; font-size: 12px; margin: 0;">Este es un email automático, por favor no respondas.</p>
          </div>
        </body>
      </html>
    `,
    text: `
      Contraseña Cambiada

      Hola${name ? ` ${name}` : ""},

      Tu contraseña ha sido cambiada exitosamente en ${appName}.

      Si no realizaste este cambio, por favor contacta a soporte inmediatamente.
    `,
  };

  try {
    const info = await transporter.sendMail(mailOptions);
    logger.info(
      { messageId: info.messageId, email },
      "Password change confirmation email sent"
    );
  } catch (error) {
    logger.error(
      { err: error as Error, email },
      "Error sending password change confirmation"
    );
    // No lanzar error
  }
};

/**
 * Sends email notification when a user is added as collaborator to a project
 */
export const sendCollaboratorInvitationEmail = async (
  collaboratorEmail: string,
  collaboratorName: string,
  projectName: string,
  addedByName: string,
  projectId: string
): Promise<void> => {
  const transporter = createTransporter();
  const appName = getEnvWithDefault("APP_NAME", EMAIL_CONFIG.DEFAULT_APP_NAME);
  const frontendUrl = getEnvWithDefault(
    "FRONTEND_URL",
    "http://localhost:5173"
  );
  const projectLink = `${frontendUrl}/projects/${projectId}`;

  const mailOptions = {
    from: `"${appName}" <${getEnvWithDefault("EMAIL_USER", EMAIL_CONFIG.DEFAULT_FROM)}>`,
    to: collaboratorEmail,
    subject: `Has sido agregado al proyecto "${projectName}"`,
    html: `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
        </head>
        <body style="font-family: Arial, sans-serif; line-height: 1.6; color: ${EMAIL_CONFIG.COLORS.TEXT}; max-width: 600px; margin: 0 auto; padding: 20px;">
          <div style="background-color: ${EMAIL_CONFIG.COLORS.BACKGROUND}; padding: 20px; border-radius: 8px; margin-bottom: 20px;">
            <h1 style="color: ${EMAIL_CONFIG.COLORS.PRIMARY}; margin-top: 0;">¡Has sido agregado a un proyecto!</h1>
            <p>Hola${collaboratorName ? ` ${collaboratorName}` : ""},</p>
            <p><strong>${addedByName}</strong> te ha agregado como colaborador del proyecto <strong>"${projectName}"</strong> en ${appName}.</p>
            <div style="text-align: center; margin: 30px 0;">
              <a href="${projectLink}" style="display: inline-block; background-color: ${EMAIL_CONFIG.COLORS.PRIMARY}; color: #ffffff; padding: 12px 30px; text-decoration: none; border-radius: 6px; font-weight: bold; font-size: 16px;">Ver Proyecto</a>
            </div>
            <p style="color: ${EMAIL_CONFIG.COLORS.TEXT_LIGHT}; font-size: 14px;">O copia y pega este enlace en tu navegador:</p>
            <p style="color: ${EMAIL_CONFIG.COLORS.PRIMARY}; font-size: 12px; word-break: break-all; background-color: #ffffff; padding: 10px; border-radius: 4px; border: 1px solid ${EMAIL_CONFIG.COLORS.BORDER};">${projectLink}</p>
            <p style="color: ${EMAIL_CONFIG.COLORS.TEXT_LIGHT}; font-size: 14px;">Ahora puedes ver y gestionar las tareas de este proyecto.</p>
            <hr style="border: none; border-top: 1px solid ${EMAIL_CONFIG.COLORS.BORDER}; margin: 20px 0;">
            <p style="color: ${EMAIL_CONFIG.COLORS.TEXT_MUTED}; font-size: 12px; margin: 0;">Este es un email automático, por favor no respondas.</p>
          </div>
        </body>
      </html>
    `,
    text: `
      Has sido agregado a un proyecto

      Hola${collaboratorName ? ` ${collaboratorName}` : ""},

      ${addedByName} te ha agregado como colaborador del proyecto "${projectName}" en ${appName}.

      Puedes acceder al proyecto en: ${projectLink}

      Ahora puedes ver y gestionar las tareas de este proyecto.
    `,
  };

  try {
    const info = await transporter.sendMail(mailOptions);
    logger.info(
      { messageId: info.messageId, email: collaboratorEmail, projectName },
      "Collaborator invitation email sent"
    );
  } catch (error) {
    logger.error(
      { err: error as Error, email: collaboratorEmail, projectName },
      "Error sending collaborator invitation email"
    );
    // No lanzar error
  }
};
