import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface PriorityBreakdownProps {
  tasksByPriority: {
    low: number;
    medium: number;
    high: number;
  };
}

export function PriorityBreakdown({ tasksByPriority }: PriorityBreakdownProps) {
  const priorities = [
    {
      label: "High Priority",
      value: tasksByPriority.high,
      variant: "destructive" as const,
    },
    {
      label: "Medium Priority",
      value: tasksByPriority.medium,
      variant: "default" as const,
    },
    {
      label: "Low Priority",
      value: tasksByPriority.low,
      variant: "secondary" as const,
    },
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle>Priority Breakdown</CardTitle>
        <CardDescription>Tasks grouped by priority level</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {priorities.map((priority) => (
          <div
            key={priority.label}
            className="flex items-center justify-between"
          >
            <span className="text-sm font-medium">{priority.label}</span>
            <Badge variant={priority.variant}>{priority.value} tasks</Badge>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
