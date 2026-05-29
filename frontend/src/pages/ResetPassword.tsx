import { useState, useEffect } from "react";
import { useNavigate, useSearchParams, Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  verifyResetToken,
  resetPassword,
} from "@services/passwordResetService";
import toast from "react-hot-toast";
import { FiLock, FiEye, FiEyeOff, FiX } from "react-icons/fi";
import { PasswordChecklist } from "@components/PasswordChecklist/PasswordChecklist";
import { validatePasswordRequirements } from "@components/PasswordChecklist/passwordUtils";
import { TIMING } from "@constants";

const resetPasswordSchema = z
  .object({
    password: z
      .string()
      .min(8, "La contraseña debe tener al menos 8 caracteres")
      .regex(
        /^(?=.*[A-Z])(?=.*[0-9])/,
        "La contraseña debe contener al menos una mayúscula y un número"
      ),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Las contraseñas no coinciden",
    path: ["confirmPassword"],
  });

type ResetPasswordFormData = z.infer<typeof resetPasswordSchema>;

export default function ResetPasswordPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token");

  const [isVerifying, setIsVerifying] = useState(true);
  const [isValidToken, setIsValidToken] = useState(false);
  const [isResetting, setIsResetting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [userEmail, setUserEmail] = useState<string>("");

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<ResetPasswordFormData>({
    resolver: zodResolver(resetPasswordSchema),
  });

  const password = watch("password", "");
  const confirmPassword = watch("confirmPassword", "");

  const isPasswordValid = password
    ? validatePasswordRequirements(password)
    : false;
  const doPasswordsMatch: boolean =
    password.length > 0 && confirmPassword.length > 0
      ? password === confirmPassword
      : true;

  // El botón debe estar deshabilitado si:
  // - Está reseteando
  // - La contraseña no cumple todos los requisitos (solo si hay password)
  // - Las contraseñas no coinciden (solo si ambas están llenas)
  const isSubmitDisabled: boolean =
    isResetting ||
    (password.length > 0 && !isPasswordValid) ||
    (password.length > 0 && confirmPassword.length > 0 && !doPasswordsMatch);

  useEffect(() => {
    const verifyToken = async () => {
      if (!token) {
        toast.error("Token de recuperación no encontrado");
        navigate("/login");
        return;
      }

      setIsVerifying(true);
      try {
        const result = await verifyResetToken(token);
        if (result.isValid) {
          setIsValidToken(true);
          if (result.email) {
            setUserEmail(result.email);
          }
        } else {
          setIsValidToken(false);
          toast.error(result.message || "Token inválido o expirado");
          setTimeout(() => {
            navigate("/login");
          }, TIMING.NAVIGATION_DELAY_MS);
        }
      } catch (error: unknown) {
        setIsValidToken(false);
        let errorMessage = "Error al verificar el token";

        if (error && typeof error === "object" && "response" in error) {
          const axiosError = error as {
            response?: {
              data?: {
                message?: string;
              };
            };
          };

          if (axiosError.response?.data?.message) {
            errorMessage = axiosError.response.data.message;
          }
        }

        toast.error(errorMessage);
        setTimeout(() => {
          navigate("/login");
        }, 2000);
      } finally {
        setIsVerifying(false);
      }
    };

    verifyToken();
  }, [token, navigate]);

  const onSubmit = async (data: ResetPasswordFormData) => {
    if (!token) {
      toast.error("Token no encontrado");
      return;
    }

    setIsResetting(true);
    try {
      await resetPassword({
        token,
        password: data.password,
      });

      toast.success("¡Contraseña restablecida exitosamente!");
      setTimeout(() => {
        navigate("/login");
      }, 2000);
    } catch (error: unknown) {
      let errorMessage = "Error al restablecer la contraseña";

      if (error && typeof error === "object" && "response" in error) {
        const axiosError = error as {
          response?: {
            data?: {
              message?: string;
            };
          };
        };

        if (axiosError.response?.data?.message) {
          errorMessage = axiosError.response.data.message;
        }
      }

      toast.error(errorMessage);
    } finally {
      setIsResetting(false);
    }
  };

  if (isVerifying) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50 px-4">
        <div className="text-center">
          <div className="spinner mx-auto mb-4 h-12 w-12"></div>
          <p className="text-gray-600">Verificando enlace de recuperación...</p>
        </div>
      </div>
    );
  }

  if (!isValidToken) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50 px-4">
        <div className="w-full max-w-md text-center">
          <div className="mb-8">
            <div className="mb-4 inline-flex h-16 w-16 items-center justify-center rounded-full bg-red-100">
              <FiX className="h-8 w-8 text-red-600" />
            </div>
            <h1 className="mb-2 text-2xl font-bold text-gray-900">
              Enlace Inválido
            </h1>
            <p className="text-gray-600">
              Este enlace de recuperación ya no es válido o ha expirado.
            </p>
          </div>
          <Link to="/login" className="btn btn-primary">
            Volver al Inicio de Sesión
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 px-4 py-12">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="mb-8 text-center">
          <div className="mb-2 flex justify-center">
            <img
              src="/logo_web.png"
              alt="TaskFlow Logo"
              className="h-24 w-auto object-contain"
            />
          </div>
        </div>

        {/* Card Container */}
        <div className="rounded-xl border border-gray-200 bg-white p-8 shadow-lg">
          {/* Header */}
          <div className="mb-6 text-center">
            <div className="mb-4 inline-flex h-16 w-16 items-center justify-center rounded-full bg-primary-50">
              <FiLock className="h-8 w-8 text-primary-400" />
            </div>
            <h1 className="mb-2 text-2xl font-bold text-gray-900">
              Restablecer Contraseña
            </h1>
            {userEmail && (
              <p className="text-sm text-gray-600">
                Ingresa una nueva contraseña para{" "}
                <span className="font-medium">{userEmail}</span>
              </p>
            )}
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            {/* Password Input */}
            <div>
              <label
                htmlFor="password"
                className="mb-2 block text-sm font-medium text-gray-700"
              >
                Nueva Contraseña
              </label>
              <div className="relative">
                <FiLock className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 transform text-gray-400" />
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  {...register("password")}
                  disabled={isResetting}
                  className={`input pl-10 pr-10 ${
                    errors.password ? "input-error" : ""
                  }`}
                  placeholder="••••••••"
                  autoComplete="new-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 transform text-gray-400 transition-colors hover:text-gray-600 focus:outline-none"
                  disabled={isResetting}
                >
                  {showPassword ? (
                    <FiEyeOff className="h-5 w-5" />
                  ) : (
                    <FiEye className="h-5 w-5" />
                  )}
                </button>
              </div>
              {errors.password && (
                <p className="mt-1 text-sm text-red-600">
                  {errors.password.message}
                </p>
              )}
            </div>

            {/* Password Checklist */}
            {password && (
              <div className="mb-4">
                <PasswordChecklist password={password} />
              </div>
            )}

            {/* Confirm Password Input */}
            <div>
              <label
                htmlFor="confirmPassword"
                className="mb-2 block text-sm font-medium text-gray-700"
              >
                Confirmar Contraseña
              </label>
              <div className="relative">
                <FiLock className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 transform text-gray-400" />
                <input
                  id="confirmPassword"
                  type={showConfirmPassword ? "text" : "password"}
                  {...register("confirmPassword")}
                  disabled={isResetting}
                  className={`input pl-10 pr-10 ${
                    errors.confirmPassword ? "input-error" : ""
                  }`}
                  placeholder="••••••••"
                  autoComplete="new-password"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 transform text-gray-400 transition-colors hover:text-gray-600 focus:outline-none"
                  disabled={isResetting}
                >
                  {showConfirmPassword ? (
                    <FiEyeOff className="h-5 w-5" />
                  ) : (
                    <FiEye className="h-5 w-5" />
                  )}
                </button>
              </div>
              {errors.confirmPassword && (
                <p className="mt-1 text-sm text-red-600">
                  {errors.confirmPassword.message}
                </p>
              )}
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isSubmitDisabled}
              className="btn btn-primary w-full"
            >
              {isResetting ? (
                <span className="flex items-center justify-center gap-2">
                  <div className="spinner h-4 w-4"></div>
                  <span>Restableciendo...</span>
                </span>
              ) : (
                "Restablecer Contraseña"
              )}
            </button>

            {/* Back to Login */}
            <div className="border-t border-gray-200 pt-4 text-center">
              <Link
                to="/login"
                className="text-sm text-gray-600 underline transition-colors hover:text-gray-900"
              >
                Volver al inicio de sesión
              </Link>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
