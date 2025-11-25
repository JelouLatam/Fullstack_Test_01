import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CheckCircle2, Circle, Clock } from "lucide-react";
import { formatDistanceToNow } from "date-fns";

interface RecentTasksProps {
  tasks: Array<{
    id: number;
    title: string;
    status: string;
    createdAt: string;
  }>;
}

const statusConfig = {
  pendiente: { icon: Circle, label: "Pendiente", color: "text-yellow-500" },
  "en progreso": { icon: Clock, label: "En Progreso", color: "text-blue-500" },
  completada: {
    icon: CheckCircle2,
    label: "Completada",
    color: "text-green-500",
  },
};

export function RecentTasks({ tasks }: RecentTasksProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Recent Tasks</CardTitle>
        <CardDescription>Your latest task activity</CardDescription>
      </CardHeader>
      <CardContent>
        {tasks.length === 0 ? (
          <p className="text-sm text-muted-foreground text-center py-4">
            No tasks yet
          </p>
        ) : (
          <div className="space-y-3">
            {tasks.map((task) => {
              const config =
                statusConfig[task.status as keyof typeof statusConfig];
              const Icon = config?.icon || Circle;

              return (
                <div
                  key={task.id}
                  className="flex items-start gap-3 p-3 rounded-lg border hover:bg-accent transition-colors"
                >
                  <Icon
                    className={`h-4 w-4 mt-0.5 flex-shrink-0 ${
                      config?.color || "text-muted-foreground"
                    }`}
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium line-clamp-2">
                      {task.title}
                    </p>
                    <div className="flex items-center gap-2 mt-1">
                      <Badge variant="outline" className="text-xs">
                        {config?.label || task.status}
                      </Badge>
                      <span className="text-xs text-muted-foreground">
                        {formatDistanceToNow(new Date(task.createdAt), {
                          addSuffix: true,
                        })}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
