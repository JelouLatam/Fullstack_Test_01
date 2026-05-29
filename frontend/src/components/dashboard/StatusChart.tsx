import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
  Legend,
} from "recharts";
import { statusLabels } from "../tasks/taskConstants";

interface StatusChartProps {
  data: {
    pendiente: number;
    en_progreso: number;
    completada: number;
  };
}

const STATUS_COLORS = {
  pendiente: "#93B1B5",
  en_progreso: "#4F7C82",
  completada: "#10b981",
};

export const StatusChart = ({ data }: StatusChartProps) => {
  const total = data.pendiente + data.en_progreso + data.completada;

  const chartData = [
    {
      name: statusLabels.pendiente,
      value: data.pendiente,
      color: STATUS_COLORS.pendiente,
    },
    {
      name: statusLabels.en_progreso,
      value: data.en_progreso,
      color: STATUS_COLORS.en_progreso,
    },
    {
      name: statusLabels.completada,
      value: data.completada,
      color: STATUS_COLORS.completada,
    },
  ].filter((item) => item.value > 0);

  if (total === 0) {
    return (
      <div className="rounded-xl border border-[#D7D7D6] bg-white p-5 transition-all duration-200 hover:border-[#4FAFC3]/30">
        <h3 className="mb-4 text-lg font-semibold text-gray-900">
          Tareas por Estado
        </h3>
        <div className="flex h-64 items-center justify-center">
          <p className="text-sm text-gray-500">No hay tareas para mostrar</p>
        </div>
      </div>
    );
  }

  // Custom tooltip
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0];
      const percentage =
        total > 0 ? ((data.value / total) * 100).toFixed(1) : 0;
      return (
        <div className="rounded-lg border border-gray-200 bg-white p-3 shadow-lg">
          <p className="text-sm font-semibold text-gray-900">{data.name}</p>
          <p className="text-sm text-gray-600">
            {data.value} tarea{data.value !== 1 ? "s" : ""} ({percentage}%)
          </p>
        </div>
      );
    }
    return null;
  };

  // Custom label para mostrar porcentaje en las secciones
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const renderCustomLabel = ({
    cx,
    cy,
    midAngle,
    innerRadius,
    outerRadius,
    percent,
  }: any) => {
    if (chartData.length === 1 || percent >= 0.99) return null;

    if (percent < 0.05) return null;

    const RADIAN = Math.PI / 180;
    const radius = innerRadius + (outerRadius - innerRadius) * 0.55;
    const x = cx + radius * Math.cos(-midAngle * RADIAN);
    const y = cy + radius * Math.sin(-midAngle * RADIAN);

    return (
      <text
        x={x}
        y={y}
        fill="white"
        textAnchor="middle"
        dominantBaseline="central"
        fontSize="11"
        fontWeight="600"
        style={{
          textShadow: "0 1px 3px rgba(0,0,0,0.5)",
          pointerEvents: "none",
          userSelect: "none",
        }}
      >
        {`${(percent * 100).toFixed(0)}%`}
      </text>
    );
  };

  return (
    <div className="rounded-xl border border-[#D7D7D6] bg-white p-5 transition-all duration-200 hover:border-[#4FAFC3]/30">
      <h3 className="mb-4 text-lg font-semibold text-gray-900">
        Tareas por Estado
      </h3>
      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={chartData}
              cx="50%"
              cy="50%"
              labelLine={false}
              label={renderCustomLabel}
              outerRadius={80}
              innerRadius={50}
              fill="#8884d8"
              dataKey="value"
            >
              {chartData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip />} />
            <Legend
              verticalAlign="bottom"
              height={36}
              iconType="circle"
              // eslint-disable-next-line @typescript-eslint/no-explicit-any
              formatter={(value, entry: any) => {
                const percentage =
                  total > 0
                    ? ((entry.payload.value / total) * 100).toFixed(1)
                    : 0;
                return `${value} (${entry.payload.value} - ${percentage}%)`;
              }}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};
