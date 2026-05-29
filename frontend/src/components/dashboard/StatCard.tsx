import { ReactNode } from "react";
import { FiTrendingUp, FiTrendingDown } from "react-icons/fi";

interface StatCardProps {
  title: string;
  value: string | number;
  icon: ReactNode;
  trend?: {
    value: number;
    isPositive: boolean;
  };
  color?: "blue" | "green" | "yellow" | "red" | "purple";
  subtitle?: string;
}

const colorConfig = {
  blue: {
    iconBg: "bg-[#4F7C82]/10",
    iconColor: "text-[#4F7C82]",
    accent: "bg-[#4F7C82]/5",
    border: "border-[#4F7C82]/20",
  },
  green: {
    iconBg: "bg-green-50",
    iconColor: "text-green-600",
    accent: "bg-green-50/50",
    border: "border-green-200/50",
  },
  yellow: {
    iconBg: "bg-yellow-50",
    iconColor: "text-yellow-600",
    accent: "bg-yellow-50/50",
    border: "border-yellow-200/50",
  },
  red: {
    iconBg: "bg-red-50",
    iconColor: "text-red-600",
    accent: "bg-red-50/50",
    border: "border-red-200/50",
  },
  purple: {
    iconBg: "bg-purple-50",
    iconColor: "text-purple-600",
    accent: "bg-purple-50/50",
    border: "border-purple-200/50",
  },
};

export const StatCard = ({
  title,
  value,
  icon,
  trend,
  color = "blue",
  subtitle,
}: StatCardProps) => {
  const colors = colorConfig[color];

  return (
    <div className="group relative flex h-full flex-col overflow-hidden rounded-xl border border-[#D7D7D6] bg-white transition-all duration-300 hover:border-[#4F7C82]/40 hover:shadow-lg">
      {/* Accent bar superior */}
      <div className={`h-1 ${colors.accent} ${colors.border} border-b`} />

      {/* Contenido principal */}
      <div className="flex flex-1 flex-col p-6">
        {/* Header con icono y título */}
        <div className="mb-4 flex items-start justify-between">
          <div className="min-w-0 flex-1">
            <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-gray-500">
              {title}
            </p>
            {subtitle && (
              <p className="mt-0.5 text-xs text-gray-400">{subtitle}</p>
            )}
          </div>
          <div
            className={`rounded-xl p-3 ${colors.iconBg} ${colors.iconColor} flex-shrink-0 transition-transform duration-300 group-hover:scale-110`}
          >
            {icon}
          </div>
        </div>

        {/* Valor principal */}
        <div className="mt-auto">
          <p className="mb-2 text-4xl font-bold leading-none text-gray-900">
            {value}
          </p>

          {/* Trend indicator */}
          {trend && (
            <div
              className={`inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-xs font-semibold ${
                trend.isPositive
                  ? "bg-green-50 text-green-700"
                  : "bg-red-50 text-red-700"
              }`}
            >
              {trend.isPositive ? (
                <FiTrendingUp className="h-3.5 w-3.5" />
              ) : (
                <FiTrendingDown className="h-3.5 w-3.5" />
              )}
              <span>{Math.abs(trend.value)}%</span>
            </div>
          )}
        </div>
      </div>

      {/* Efecto de hover */}
      <div
        className={`absolute inset-0 ${colors.accent} pointer-events-none opacity-0 transition-opacity duration-300 group-hover:opacity-5`}
      />
    </div>
  );
};
