import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  Cell,
} from "recharts";
import { priorityLabels } from "../tasks/taskConstants";

interface PriorityChartProps {
  data: {
    baja: number;
    media: number;
    alta: number;
  };
}

interface ChartDataItem {
  name: string;
  value: number;
  color: string;
  percentage: string;
}

const PRIORITY_COLORS = {
  baja: "#10b981",
  media: "#f59e0b",
  alta: "#ef4444",
};

export const PriorityChart = ({ data }: PriorityChartProps) => {
  const total = data.baja + data.media + data.alta;

  const chartData = [
    {
      name: priorityLabels.baja,
      value: data.baja,
      color: PRIORITY_COLORS.baja,
      percentage: total > 0 ? ((data.baja / total) * 100).toFixed(1) : 0,
    },
    {
      name: priorityLabels.media,
      value: data.media,
      color: PRIORITY_COLORS.media,
      percentage: total > 0 ? ((data.media / total) * 100).toFixed(1) : 0,
    },
    {
      name: priorityLabels.alta,
      value: data.alta,
      color: PRIORITY_COLORS.alta,
      percentage: total > 0 ? ((data.alta / total) * 100).toFixed(1) : 0,
    },
  ];

  if (total === 0) {
    return (
      <div className="rounded-xl border border-[#D7D7D6] bg-white p-5 transition-all duration-200 hover:border-[#4FAFC3]/30">
        <h3 className="mb-4 text-lg font-semibold text-gray-900">
          Tareas por Prioridad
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
      const data = payload[0]?.payload as ChartDataItem;
      if (!data) return null;
      return (
        <div className="rounded-lg border border-gray-200 bg-white p-3 shadow-lg">
          <p className="text-sm font-semibold text-gray-900">{data.name}</p>
          <p className="text-sm text-gray-600">
            {data.value} tarea{data.value !== 1 ? "s" : ""} ({data.percentage}%)
          </p>
        </div>
      );
    }
    return null;
  };

  // Custom label para mostrar el valor en la barra
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const renderCustomLabel = (props: any) => {
    const { x, y, width, value } = props;
    if (value === 0 || !x || !y || !width) return null;
    return (
      <text
        x={x + width / 2}
        y={y - 5}
        fill="#374151"
        textAnchor="middle"
        className="text-xs font-semibold"
      >
        {value}
      </text>
    );
  };

  return (
    <div className="rounded-xl border border-[#D7D7D6] bg-white p-5 transition-all duration-200 hover:border-[#4FAFC3]/30">
      <h3 className="mb-4 text-lg font-semibold text-gray-900">
        Tareas por Prioridad
      </h3>
      {/* Leyenda */}
      <div className="mb-4 flex flex-wrap justify-center gap-6">
        {chartData.map((item, index) => (
          <div key={index} className="flex items-center gap-2">
            <div
              className="h-3 w-3 rounded-full"
              style={{ backgroundColor: item.color }}
            />
            <span className="text-sm text-gray-700">
              {item.name} ({item.percentage}%)
            </span>
          </div>
        ))}
      </div>
      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={chartData}
            margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
            <XAxis
              dataKey="name"
              tick={{ fill: "#6b7280", fontSize: 12 }}
              axisLine={{ stroke: "#d1d5db" }}
            />
            <YAxis
              tick={{ fill: "#6b7280", fontSize: 12 }}
              axisLine={{ stroke: "#d1d5db" }}
            />
            <Tooltip content={<CustomTooltip />} />
            <Legend content={() => null} />
            <Bar
              dataKey="value"
              radius={[8, 8, 0, 0]}
              label={renderCustomLabel}
            >
              {chartData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};
