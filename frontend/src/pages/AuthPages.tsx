import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { z } from "zod";
import { Field, inputClass, primaryButton } from "../components/ui";
import { useAuth } from "../context/AuthContext";
import { getErrorMessage } from "../lib/errors";

const loginSchema = z.object({
  email: z.email("Email inválido"),
  password: z.string().min(1, "La contraseña es obligatoria"),
});
const registerSchema = z.object({
  name: z.string().trim().min(2, "Mínimo 2 caracteres"),
  email: z.email("Email inválido"),
  password: z
    .string()
    .min(8, "Mínimo 8 caracteres")
    .regex(/[A-Za-z]/, "Debe incluir una letra")
    .regex(/\d/, "Debe incluir un número"),
});

function AuthShell({ title, subtitle, children }: { title: string; subtitle: string; children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 p-4">
      <div className="w-full max-w-sm rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <h1 className="text-2xl font-bold text-indigo-600">ProjectHub</h1>
        <h2 className="mt-4 text-lg font-semibold">{title}</h2>
        <p className="mb-4 text-sm text-slate-500">{subtitle}</p>
        {children}
      </div>
    </div>
  );
}

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [serverError, setServerError] = useState("");
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<z.infer<typeof loginSchema>>({ resolver: zodResolver(loginSchema) });

  const onSubmit = handleSubmit(async (data) => {
    setServerError("");
    try {
      await login(data.email, data.password);
      navigate((location.state as { from?: string } | null)?.from ?? "/", { replace: true });
    } catch (e) {
      setServerError(getErrorMessage(e));
    }
  });

  return (
    <AuthShell title="Iniciar sesión" subtitle="Entra para ver tus proyectos">
      <form onSubmit={onSubmit} className="space-y-3" noValidate>
        <Field label="Email" error={errors.email?.message}>
          <input type="email" autoComplete="email" className={inputClass} {...register("email")} />
        </Field>
        <Field label="Contraseña" error={errors.password?.message}>
          <input type="password" autoComplete="current-password" className={inputClass} {...register("password")} />
        </Field>
        {serverError && <p role="alert" className="text-sm text-red-600">{serverError}</p>}
        <button type="submit" disabled={isSubmitting} className={`${primaryButton} w-full`}>
          {isSubmitting ? "Entrando..." : "Entrar"}
        </button>
      </form>
      <p className="mt-4 text-center text-sm text-slate-500">
        ¿No tienes cuenta? <Link to="/register" className="font-medium text-indigo-600">Regístrate</Link>
      </p>
    </AuthShell>
  );
}

export function RegisterPage() {
  const { register: signUp } = useAuth();
  const navigate = useNavigate();
  const [serverError, setServerError] = useState("");
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<z.infer<typeof registerSchema>>({ resolver: zodResolver(registerSchema) });

  const onSubmit = handleSubmit(async (data) => {
    setServerError("");
    try {
      await signUp(data.name, data.email, data.password);
      navigate("/", { replace: true });
    } catch (e) {
      setServerError(getErrorMessage(e));
    }
  });

  return (
    <AuthShell title="Crear cuenta" subtitle="Es gratis y toma un minuto">
      <form onSubmit={onSubmit} className="space-y-3" noValidate>
        <Field label="Nombre" error={errors.name?.message}>
          <input autoComplete="name" className={inputClass} {...register("name")} />
        </Field>
        <Field label="Email" error={errors.email?.message}>
          <input type="email" autoComplete="email" className={inputClass} {...register("email")} />
        </Field>
        <Field label="Contraseña" error={errors.password?.message}>
          <input type="password" autoComplete="new-password" className={inputClass} {...register("password")} />
        </Field>
        {serverError && <p role="alert" className="text-sm text-red-600">{serverError}</p>}
        <button type="submit" disabled={isSubmitting} className={`${primaryButton} w-full`}>
          {isSubmitting ? "Creando..." : "Crear cuenta"}
        </button>
      </form>
      <p className="mt-4 text-center text-sm text-slate-500">
        ¿Ya tienes cuenta? <Link to="/login" className="font-medium text-indigo-600">Inicia sesión</Link>
      </p>
    </AuthShell>
  );
}
