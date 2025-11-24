import { useState, useEffect, useRef, useCallback } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useAuthStore } from "@store/authStore";
import {
  verifyTwoFactorCode,
  resendTwoFactorCode,
} from "@services/twoFactorService";
import toast from "react-hot-toast";
import { FiMail } from "react-icons/fi";

interface LocationState {
  userId: string;
  email: string;
}

export default function TwoFactorAuthPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login: setAuth } = useAuthStore();

  const { userId, email } = (location.state as LocationState) || {};

  const [code, setCode] = useState<string[]>(Array(6).fill(""));
  const [isVerifying, setIsVerifying] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [resendCountdown, setResendCountdown] = useState(45);
  const [hasError, setHasError] = useState(false);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    if (!userId || !email) {
      toast.error("Sesión inválida. Por favor, inicia sesión nuevamente.");
      navigate("/login");
    }
  }, [userId, email, navigate]);

  useEffect(() => {
    if (inputRefs.current[0]) {
      inputRefs.current[0].focus();
    }
  }, []);

  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (resendCountdown > 0) {
      timer = setInterval(() => {
        setResendCountdown((prev) => prev - 1);
      }, 1000);
    }
    return () => {
      if (timer) clearInterval(timer);
    };
  }, [resendCountdown]);

  const handleSubmit = useCallback(async () => {
    const joinedCode = code.join("");
    if (joinedCode.length !== 6) {
      toast.error("Por favor, ingresa el código completo de 6 dígitos.");
      return;
    }

    if (!userId) {
      toast.error("Sesión inválida. Por favor, inicia sesión nuevamente.");
      navigate("/login");
      return;
    }

    setIsVerifying(true);
    try {
      const response = await verifyTwoFactorCode({
        userId,
        code: joinedCode,
      });

      setAuth(response);
      toast.success("¡Código verificado exitosamente!");
      navigate("/dashboard");
    } catch (error: unknown) {
      let errorMessage =
        "Código inválido o expirado. Por favor, intenta nuevamente.";

      if (error && typeof error === "object" && "response" in error) {
        const axiosError = error as {
          response?: {
            status?: number;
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
      setHasError(true);
      setCode(Array(6).fill(""));
      setTimeout(() => {
        setHasError(false);
        inputRefs.current[0]?.focus();
      }, 500);
    } finally {
      setIsVerifying(false);
    }
  }, [code, userId, navigate, setAuth]);

  useEffect(() => {
    const joinedCode = code.join("");
    if (joinedCode.length === 6 && !isVerifying && !hasError) {
      handleSubmit();
    }
  }, [code, isVerifying, hasError, handleSubmit]);

  const handleDigitChange = (
    e: React.ChangeEvent<HTMLInputElement>,
    index: number
  ) => {
    if (hasError) {
      setCode(Array(6).fill(""));
      setHasError(false);
      setIsVerifying(false);
    }

    const value = e.target.value;
    if (/^\d?$/.test(value)) {
      const newCode = [...code];
      newCode[index] = value;
      setCode(newCode);

      if (value && index < code.length - 1) {
        inputRefs.current[index + 1]?.focus();
      }
    }
  };

  const handleInputClick = (index: number) => {
    setCode(Array(6).fill(""));
    setHasError(false);
    setIsVerifying(false);
    setTimeout(() => {
      inputRefs.current[index]?.focus();
    }, 0);
  };

  const handleDigitKeyDown = (
    e: React.KeyboardEvent<HTMLInputElement>,
    index: number
  ) => {
    if (e.key === "Backspace" && code[index] === "" && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pasteData = e.clipboardData.getData("text").slice(0, 6);
    if (/^\d+$/.test(pasteData)) {
      const newCode = pasteData.split("");
      while (newCode.length < 6) {
        newCode.push("");
      }
      setCode(newCode);

      newCode.forEach((digit, index) => {
        if (inputRefs.current[index]) {
          inputRefs.current[index]!.value = digit;
        }
      });

      const lastFilledIndex = Math.min(pasteData.length, code.length) - 1;
      inputRefs.current[lastFilledIndex]?.focus();
    }
  };

  const handleResendCode = async () => {
    if (!userId) {
      toast.error("Sesión inválida. Por favor, inicia sesión nuevamente.");
      navigate("/login");
      return;
    }

    setIsResending(true);
    setCode(Array(6).fill(""));
    setHasError(false);
    setIsVerifying(false);

    try {
      await resendTwoFactorCode({ userId });
      toast.success("Código de verificación reenviado a tu email");
      setResendCountdown(45);
      if (inputRefs.current[0]) {
        inputRefs.current[0].focus();
      }
    } catch (error: unknown) {
      let errorMessage =
        "Error al reenviar el código. Por favor, intenta nuevamente.";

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
      setIsResending(false);
    }
  };

  const maskEmail = (email: string): string => {
    const [username, domain] = email.split("@");
    if (!username || !domain) return email;
    const maskedUsername = `${username.substring(0, 2)}${"*".repeat(
      username.length - 2
    )}`;
    return `${maskedUsername}@${domain}`;
  };

  if (!userId || !email) {
    return null;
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
          <div className="mb-8 text-center">
            <div className="mb-4 inline-flex h-16 w-16 items-center justify-center rounded-full bg-primary-50">
              <FiMail className="h-8 w-8 text-primary-400" />
            </div>
            <h1 className="mb-2 text-2xl font-bold text-gray-900">
              Verificación de Código
            </h1>
            <p className="text-sm text-gray-600">
              Hemos enviado un código de verificación de 6 dígitos a
            </p>
            <div className="mt-3 inline-flex items-center gap-2 rounded-lg bg-gray-50 px-4 py-2">
              <span className="text-sm font-medium text-gray-700">
                {maskEmail(email)}
              </span>
            </div>
          </div>

          {/* Code Input */}
          <div className="mb-6">
            <label className="mb-4 block text-center text-sm font-medium text-gray-700">
              Ingresa el código de verificación
            </label>
            <div
              className={`flex justify-center gap-3 ${
                hasError ? "animate-shake" : ""
              }`}
            >
              {code.map((digit, index) => (
                <input
                  key={index}
                  type="text"
                  inputMode="numeric"
                  maxLength={1}
                  value={digit}
                  onChange={(e) => handleDigitChange(e, index)}
                  onClick={() => handleInputClick(index)}
                  onPaste={handlePaste}
                  onKeyDown={(e) => handleDigitKeyDown(e, index)}
                  ref={(ref) => {
                    inputRefs.current[index] = ref;
                  }}
                  disabled={isVerifying}
                  className={`h-16 w-14 rounded-lg border-2 text-center text-2xl font-bold transition-all focus:border-primary-400 focus:outline-none focus:ring-2 focus:ring-primary-400 ${
                    hasError
                      ? "border-red-500 bg-red-50 text-red-600"
                      : "border-gray-300 bg-white text-gray-900 hover:border-primary-300"
                  } disabled:cursor-not-allowed disabled:opacity-50`}
                />
              ))}
            </div>
            {isVerifying && (
              <div className="mt-4 flex justify-center">
                <div className="spinner h-6 w-6"></div>
              </div>
            )}
            {hasError && (
              <p className="mt-3 text-center text-sm text-red-600">
                Código inválido. Por favor, intenta nuevamente.
              </p>
            )}
          </div>

          {/* Resend Code */}
          <div className="mb-6 text-center">
            <p className="mb-3 text-sm text-gray-600">
              ¿No recibiste el código?
            </p>
            <button
              type="button"
              onClick={handleResendCode}
              disabled={resendCountdown > 0 || isResending}
              className="text-sm font-medium text-primary-400 transition-colors hover:text-primary-500 focus:outline-none disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isResending ? (
                <span className="flex items-center justify-center gap-2">
                  <div className="spinner h-4 w-4"></div>
                  <span>Reenviando...</span>
                </span>
              ) : resendCountdown > 0 ? (
                `Reenviar código en ${resendCountdown}s`
              ) : (
                "Reenviar código"
              )}
            </button>
          </div>

          {/* Divider */}
          <div className="my-6 border-t border-gray-200"></div>

          {/* Back to Login */}
          <div className="text-center">
            <button
              type="button"
              onClick={() => navigate("/login")}
              className="btn btn-outline flex w-full items-center justify-center gap-2"
              disabled={isVerifying}
            >
              Volver al inicio de sesión
            </button>
          </div>
        </div>

        {/* Footer Info */}
        <div className="mt-6 text-center">
          <p className="text-xs text-gray-500">
            El código expira en 15 minutos. Si no lo recibes, verifica tu
            carpeta de spam.
          </p>
        </div>
      </div>
    </div>
  );
}
