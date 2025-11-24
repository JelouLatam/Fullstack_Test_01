import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useAuthStore } from "@store/authStore";
import { login } from "@services/authService";
import type { LoginWith2FAResponse } from "@services/twoFactorService";
import { requestPasswordReset } from "@services/passwordResetService";
import toast from "react-hot-toast";
import { FiMail, FiLock, FiEye, FiEyeOff, FiX } from "react-icons/fi";

const loginSchema = z.object({
  email: z.string().email("Email inválido"),
  password: z.string().min(1, "La contraseña es requerida"),
});

type LoginFormData = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const navigate = useNavigate();
  const { login: setAuth } = useAuthStore();
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [isForgotPasswordOpen, setIsForgotPasswordOpen] = useState(false);
  const [resetEmail, setResetEmail] = useState("");
  const [isResetting, setIsResetting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data: LoginFormData) => {
    setIsLoading(true);
    try {
      const response = await login(data);

      if ("requiresTwoFactor" in response && response.requiresTwoFactor) {
        const twoFactorResponse = response as LoginWith2FAResponse;
        navigate("/two-factor-auth", {
          state: {
            userId: twoFactorResponse.userId,
            email: twoFactorResponse.email,
          },
        });
        toast.success(twoFactorResponse.message);
        return;
      }

      const authResponse = response as Awaited<ReturnType<typeof login>>;
      if ("token" in authResponse) {
        setAuth(authResponse);
        toast.success("¡Bienvenido de nuevo!");
        navigate("/dashboard");
      }
    } catch (error: unknown) {
      let errorMessage = "Error al iniciar sesión";

      if (error && typeof error === "object" && "response" in error) {
        const axiosError = error as {
          response?: {
            status?: number;
            data?: {
              message?: string;
              error?: string;
            };
          };
        };

        if (axiosError.response?.status === 429) {
          errorMessage =
            axiosError.response.data?.message ||
            "Demasiados intentos. Por favor, espera unos minutos antes de intentar nuevamente.";
        } else if (axiosError.response?.status === 401) {
          errorMessage =
            "Credenciales inválidas. Por favor, verifica tu email y contraseña.";
        } else if (axiosError.response?.data?.message) {
          errorMessage = axiosError.response.data.message;
        } else if (axiosError.response?.data?.error) {
          errorMessage = axiosError.response.data.error;
        }
      } else if (error instanceof Error) {
        errorMessage = error.message;
      }

      toast.error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen overflow-hidden">
      {/* Left Column - Form */}
      <div className="z-10 flex w-full flex-col items-start justify-between bg-white p-8 lg:w-1/3">
        {/* Logo */}
        <div className="mb-8">
          <img
            src="/logo_web.png"
            alt="TaskFlow Logo"
            className="h-24 w-auto object-contain"
          />
        </div>

        {/* Form Container */}
        <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center lg:mx-0">
          <form onSubmit={handleSubmit(onSubmit)} className="w-full">
            <h1 className="mb-6 text-3xl font-semibold text-gray-900">
              Log in
            </h1>
            <h5 className="mb-6 text-base font-normal text-gray-600">
              Need a TaskFlow account?{" "}
              <Link
                to="/register"
                className="font-medium text-lw-blue transition-colors hover:text-lw-blue-hover"
                style={{
                  cursor: isLoading ? "default" : "pointer",
                  opacity: isLoading ? 0.6 : 1,
                  pointerEvents: isLoading ? "none" : "auto",
                }}
              >
                Create an account
              </Link>
            </h5>

            <hr className="my-6 h-px border-none bg-gray-300" />

            {/* Email Input */}
            <div className="mb-5">
              <label
                htmlFor="email"
                className="mb-2 block text-sm font-medium text-gray-700"
              >
                Email Address
              </label>
              <div className="relative">
                <FiMail className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 transform text-gray-400" />
                <input
                  id="email"
                  type="email"
                  {...register("email")}
                  disabled={isLoading}
                  className={`input pl-10 ${errors.email ? "input-error" : ""}`}
                  placeholder="your@email.com"
                  autoComplete="email"
                />
              </div>
              {errors.email && (
                <p className="mt-1 text-sm text-red-600">
                  {errors.email.message}
                </p>
              )}
            </div>

            {/* Password Input */}
            <div className="mb-5">
              <label
                htmlFor="password"
                className="mb-2 block text-sm font-medium text-gray-700"
              >
                Password
              </label>
              <div className="relative">
                <FiLock className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 transform text-gray-400" />
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  {...register("password")}
                  disabled={isLoading}
                  className={`input pl-10 pr-10 ${errors.password ? "input-error" : ""}`}
                  placeholder="••••••••"
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 transform text-gray-400 transition-colors hover:text-gray-600 focus:outline-none"
                  disabled={isLoading}
                  aria-label={
                    showPassword ? "Ocultar contraseña" : "Mostrar contraseña"
                  }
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

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isLoading}
              className="mb-4 w-full rounded bg-lw-blue px-4 py-3 font-semibold text-white transition-colors duration-200 hover:bg-lw-blue-hover focus:outline-none focus:ring-2 focus:ring-lw-blue focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isLoading ? (
                <span className="flex items-center justify-center gap-2">
                  <div className="spinner h-4 w-4"></div>
                  <span>Logging in...</span>
                </span>
              ) : (
                "Log in"
              )}
            </button>

            {/* Forgot Password Link */}
            <div className="mb-6 text-center">
              <button
                type="button"
                onClick={() => setIsForgotPasswordOpen(true)}
                className="text-sm text-gray-600 underline transition-colors hover:text-gray-900 focus:outline-none"
                disabled={isLoading}
                style={{
                  cursor: isLoading ? "default" : "pointer",
                  opacity: isLoading ? 0.6 : 1,
                }}
              >
                Forgot your password?
              </button>
            </div>
          </form>
        </div>

        {/* Footer Links */}
        <div className="mx-auto mt-auto flex w-full max-w-md items-center justify-center gap-2 pt-6 lg:mx-0">
          <a
            href="#"
            className="text-sm text-gray-600 transition-colors hover:text-gray-900"
            onClick={(e) => {
              e.preventDefault();
              toast("Términos de servicio próximamente", { icon: "ℹ️" });
            }}
          >
            Terms of Service
          </a>
          <span className="text-xs text-gray-600">•</span>
          <a
            href="#"
            className="text-sm text-gray-600 transition-colors hover:text-gray-900"
            onClick={(e) => {
              e.preventDefault();
              toast("Política de privacidad próximamente", { icon: "ℹ️" });
            }}
          >
            Privacy Policy
          </a>
        </div>
      </div>

      {/* Right Column - Background */}
      <div className="relative hidden overflow-hidden lg:block lg:w-2/3">
        <div className="via-lw-light-blue to-lw-lighter-blue absolute inset-0 bg-gradient-to-br from-lw-blue"></div>
        <img
          src="/background.png"
          alt="Background"
          className="absolute inset-0 h-full w-full object-cover"
        />
      </div>

      {/* Forgot Password Modal */}
      {isForgotPasswordOpen && (
        <>
          <div
            className="fixed inset-0 z-50 bg-black bg-opacity-50"
            onClick={() => setIsForgotPasswordOpen(false)}
          />
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div
              className="w-full max-w-md rounded-xl border border-gray-200 bg-white p-6 shadow-lg"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-2xl font-semibold text-gray-900">
                  Recuperar Contraseña
                </h2>
                <button
                  onClick={() => setIsForgotPasswordOpen(false)}
                  className="text-gray-400 transition-colors hover:text-gray-600"
                  disabled={isResetting}
                >
                  <FiX className="h-5 w-5" />
                </button>
              </div>
              <p className="mb-6 text-sm text-gray-600">
                Te enviaremos un enlace a tu email para restablecer tu
                contraseña.
              </p>
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  if (!resetEmail || isResetting) return;

                  setIsResetting(true);
                  try {
                    await requestPasswordReset({ email: resetEmail });
                    toast.success(
                      "Si existe una cuenta con este email, se ha enviado un enlace de recuperación."
                    );
                    setIsForgotPasswordOpen(false);
                    setResetEmail("");
                  } catch (error: unknown) {
                    let errorMessage =
                      "Error al solicitar recuperación de contraseña";

                    if (
                      error &&
                      typeof error === "object" &&
                      "response" in error
                    ) {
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
                }}
              >
                <div className="mb-4">
                  <label
                    htmlFor="reset-email"
                    className="mb-2 block text-sm font-medium text-gray-700"
                  >
                    Email Address
                  </label>
                  <div className="relative">
                    <FiMail className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 transform text-gray-400" />
                    <input
                      id="reset-email"
                      type="email"
                      value={resetEmail}
                      onChange={(e) => setResetEmail(e.target.value)}
                      disabled={isResetting}
                      className="input w-full pl-10"
                      placeholder="your@email.com"
                      required
                      autoComplete="email"
                    />
                  </div>
                </div>
                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={() => setIsForgotPasswordOpen(false)}
                    disabled={isResetting}
                    className="btn btn-outline flex-1"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    disabled={isResetting || !resetEmail}
                    className="btn btn-primary flex-1"
                  >
                    {isResetting ? (
                      <span className="flex items-center justify-center gap-2">
                        <div className="spinner h-4 w-4"></div>
                        <span>Enviando...</span>
                      </span>
                    ) : (
                      "Enviar Email"
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
