import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";

interface TaskDistributionChartProps {
  tasksByStatus: {
    pending: number;
    inProgress: number;
    done: number;
  };
}

export function TaskDistributionChart({
  tasksByStatus,
}: TaskDistributionChartProps) {
  const total =
    tasksByStatus.pending +
    tasksByStatus.inProgress +
    tasksByStatus.done;

  const getPercentage = (value: number) => {
    if (total === 0) return 0;
    return Math.round((value / total) * 100);
  };

  const statusConfig = [
    {
      label: "Pendiente",
      value: tasksByStatus.pending,
      color: "bg-yellow-500",
      percentage: getPercentage(tasksByStatus.pending),
    },
    {
      label: "En Progreso",
      value: tasksByStatus.inProgress,
      color: "bg-blue-500",
      percentage: getPercentage(tasksByStatus.inProgress),
    },
    {
      label: "Completada",
      value: tasksByStatus.done,
      color: "bg-green-500",
      percentage: getPercentage(tasksByStatus.done),
    },
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle>Tasks by Status</CardTitle>
        <CardDescription>
          Distribution of tasks across different statuses
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {statusConfig.map((status) => (
          <div key={status.label} className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <div className="flex items-center gap-2">
                <div className={`w-3 h-3 rounded-full ${status.color}`} />
                <span className="font-medium">{status.label}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-muted-foreground">{status.value}</span>
                <span className="text-muted-foreground">
                  ({status.percentage}%)
                </span>
              </div>
            </div>
            <Progress value={status.percentage} className="h-2" />
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
