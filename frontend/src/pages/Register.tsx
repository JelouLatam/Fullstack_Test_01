import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useAuthStore } from "@store/authStore";
import { register as registerUser } from "@services/authService";
import toast from "react-hot-toast";
import { FiMail, FiLock, FiUser, FiEye, FiEyeOff } from "react-icons/fi";
import { PasswordChecklist } from "@components/PasswordChecklist/PasswordChecklist";
import { validatePasswordRequirements } from "@components/PasswordChecklist/passwordUtils";

const registerSchema = z
  .object({
    name: z.string().min(2, "El nombre debe tener al menos 2 caracteres"),
    email: z.string().email("Email inválido"),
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

type RegisterFormData = z.infer<typeof registerSchema>;

export default function RegisterPage() {
  const navigate = useNavigate();
  const { login: setAuth } = useAuthStore();
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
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
  // - Está cargando
  // - La contraseña no cumple todos los requisitos (solo si hay password)
  // - Las contraseñas no coinciden (solo si ambas están llenas)
  const isSubmitDisabled: boolean =
    isLoading ||
    (password.length > 0 && !isPasswordValid) ||
    (password.length > 0 && confirmPassword.length > 0 && !doPasswordsMatch);

  const onSubmit = async (data: RegisterFormData) => {
    setIsLoading(true);
    try {
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const { confirmPassword, ...registerData } = data;
      const response = await registerUser(registerData);
      setAuth(response);
      toast.success("¡Cuenta creada exitosamente!");
      navigate("/dashboard");
    } catch (error: unknown) {
      let errorMessage = "Error al registrar usuario";

      if (error && typeof error === "object" && "response" in error) {
        interface ValidationError {
          message?: string;
          msg?: string;
          field?: string;
          path?: string;
          value?: string;
        }

        const axiosError = error as {
          response?: {
            data?: {
              message?: string;
              errors?: ValidationError[];
              error?: string;
            };
          };
        };

        if (axiosError.response?.data) {
          if (axiosError.response.data.message) {
            errorMessage = axiosError.response.data.message;
          } else if (
            axiosError.response.data.errors &&
            Array.isArray(axiosError.response.data.errors)
          ) {
            axiosError.response.data.errors.forEach((err: ValidationError) => {
              let errorMsg = err.message || err.msg;
              if (!errorMsg) {
                const field = err.field || err.path;
                if (field === "password") {
                  const errorValue = err.value || "";
                  if (errorValue.length < 8) {
                    errorMsg = "La contraseña debe tener al menos 8 caracteres";
                  } else if (
                    !/[A-Z]/.test(errorValue) ||
                    !/[a-z]/.test(errorValue)
                  ) {
                    errorMsg =
                      "La contraseña debe incluir mayúsculas y minúsculas";
                  } else if (!/[0-9]/.test(errorValue)) {
                    errorMsg = "La contraseña debe contener al menos un número";
                  } else if (!/[!@#$%^&*(),.?":{}|<>]/.test(errorValue)) {
                    errorMsg =
                      "La contraseña debe contener al menos un carácter especial";
                  } else {
                    errorMsg =
                      "La contraseña no cumple con todos los requisitos";
                  }
                } else if (field === "email") {
                  errorMsg = "El email no es válido o ya está en uso";
                } else if (field === "name") {
                  errorMsg = "El nombre no es válido";
                } else {
                  errorMsg = "Error de validación en el formulario";
                }
              }
              toast.error(errorMsg);
            });
            setIsLoading(false);
            return;
          } else if (axiosError.response.data.error) {
            errorMessage = axiosError.response.data.error;
          }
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
      {/* Left Column - Form (33% desktop, 100% mobile) */}
      <div className="z-10 flex w-full flex-col items-start justify-between bg-white p-8 lg:w-1/3">
        {/* Logo */}
        <div className="mb-8">
          <img
            src="/logo_web.png"
            alt="TaskFlow Logo"
            className="h-16 w-auto object-contain"
          />
        </div>

        {/* Form Container */}
        <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center lg:mx-0">
          <form onSubmit={handleSubmit(onSubmit)} className="w-full">
            <h1 className="mb-6 text-3xl font-semibold text-gray-900">
              Create an account
            </h1>
            <h5 className="mb-6 text-base font-normal text-gray-600">
              Already have a TaskFlow account?{" "}
              <Link
                to="/login"
                className="font-medium text-lw-blue transition-colors hover:text-lw-blue-hover"
                style={{
                  cursor: isLoading ? "default" : "pointer",
                  opacity: isLoading ? 0.6 : 1,
                  pointerEvents: isLoading ? "none" : "auto",
                }}
              >
                Log in
              </Link>
            </h5>

            <hr className="my-6 h-px border-none bg-gray-300" />

            {/* Name Input */}
            <div className="mb-5">
              <label
                htmlFor="name"
                className="mb-2 block text-sm font-medium text-gray-700"
              >
                Full Name
              </label>
              <div className="relative">
                <FiUser className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 transform text-gray-400" />
                <input
                  id="name"
                  type="text"
                  {...register("name")}
                  disabled={isLoading}
                  className={`input pl-10 ${errors.name ? "input-error" : ""}`}
                  placeholder="John Doe"
                  autoComplete="name"
                />
              </div>
              {errors.name && (
                <p className="mt-1 text-sm text-red-600">
                  {errors.name.message}
                </p>
              )}
            </div>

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
                  autoComplete="new-password"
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
              {errors.password && !password && (
                <p className="mt-1 text-sm text-red-600">
                  {errors.password.message}
                </p>
              )}
              {password && <PasswordChecklist password={password} />}
            </div>

            {/* Confirm Password Input */}
            <div className="mb-5">
              <label
                htmlFor="confirmPassword"
                className="mb-2 block text-sm font-medium text-gray-700"
              >
                Confirm Password
              </label>
              <div className="relative">
                <FiLock className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 transform text-gray-400" />
                <input
                  id="confirmPassword"
                  type={showConfirmPassword ? "text" : "password"}
                  {...register("confirmPassword")}
                  disabled={isLoading}
                  className={`input pl-10 pr-10 ${errors.confirmPassword ? "input-error" : ""}`}
                  placeholder="••••••••"
                  autoComplete="new-password"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 transform text-gray-400 transition-colors hover:text-gray-600 focus:outline-none"
                  disabled={isLoading}
                  aria-label={
                    showConfirmPassword
                      ? "Ocultar contraseña"
                      : "Mostrar contraseña"
                  }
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
              className="mb-4 w-full rounded bg-lw-blue px-4 py-3 font-semibold text-white transition-colors duration-200 hover:bg-lw-blue-hover focus:outline-none focus:ring-2 focus:ring-lw-blue focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isLoading ? (
                <span className="flex items-center justify-center gap-2">
                  <div className="spinner h-4 w-4"></div>
                  <span>Creating account...</span>
                </span>
              ) : (
                "Create account"
              )}
            </button>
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
    </div>
  );
}
