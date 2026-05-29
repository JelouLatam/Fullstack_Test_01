import { FiCheck, FiX } from "react-icons/fi";

interface PasswordRequirement {
  label: string;
  isValid: boolean;
}

interface PasswordChecklistProps {
  password: string;
}

/**
 * Componente que muestra los requisitos de contraseña y su estado de cumplimiento
 *
 * @param password - Contraseña a validar
 */
export function PasswordChecklist({ password }: PasswordChecklistProps) {
  const requirements: PasswordRequirement[] = [
    {
      label: "Al menos 8 caracteres de longitud",
      isValid: password.length >= 8,
    },
    {
      label: "Incluye letras mayúsculas y minúsculas",
      isValid: /[A-Z]/.test(password) && /[a-z]/.test(password),
    },
    {
      label: "Contiene números",
      isValid: /[0-9]/.test(password),
    },
    {
      label: "Contiene caracteres especiales",
      isValid: /[!@#$%^&*(),.?":{}|<>]/.test(password),
    },
  ];

  const leftCol = requirements.slice(0, 2);
  const rightCol = requirements.slice(2);

  return (
    <div className="mt-3 rounded-lg border border-gray-200 bg-gray-50 p-4">
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        {/* Columna izquierda */}
        <ul className="space-y-2">
          {leftCol.map((requirement, index) => (
            <li
              key={index}
              className={`flex items-center gap-2 text-sm transition-colors ${
                requirement.isValid ? "text-green-600" : "text-gray-500"
              }`}
            >
              {requirement.isValid ? (
                <FiCheck className="h-4 w-4 flex-shrink-0" aria-hidden="true" />
              ) : (
                <FiX className="h-4 w-4 flex-shrink-0" aria-hidden="true" />
              )}
              <span>{requirement.label}</span>
            </li>
          ))}
        </ul>
        {/* Columna derecha */}
        <ul className="space-y-2">
          {rightCol.map((requirement, index) => (
            <li
              key={index + 2}
              className={`flex items-center gap-2 text-sm transition-colors ${
                requirement.isValid ? "text-green-600" : "text-gray-500"
              }`}
            >
              {requirement.isValid ? (
                <FiCheck className="h-4 w-4 flex-shrink-0" aria-hidden="true" />
              ) : (
                <FiX className="h-4 w-4 flex-shrink-0" aria-hidden="true" />
              )}
              <span>{requirement.label}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
