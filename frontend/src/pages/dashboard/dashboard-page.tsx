import { useDashboard } from "@/hooks/use-dashboard";
import { StatsCard } from "@/components/dashboard/stats-card";
import { TaskDistributionChart } from "@/components/dashboard/task-distribution-chart";
import { RecentProjects } from "@/components/dashboard/recent-projects";
import { RecentTasks } from "@/components/dashboard/recent-tasks";
import { QuickActions } from "@/components/dashboard/quick-actions";
import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent } from "@/components/ui/card";
import { FolderKanban, ListTodo, Users, CheckCircle2 } from "lucide-react";

export function DashboardPage() {
  const { data: stats, isLoading } = useDashboard();

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div>
          <Skeleton className="h-10 w-64 mb-2" />
          <Skeleton className="h-5 w-96" />
        </div>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-32" />
          ))}
        </div>
        <div className="grid gap-6 md:grid-cols-2">
          <Skeleton className="h-96" />
          <Skeleton className="h-96" />
        </div>
      </div>
    );
  }

  if (!stats) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center justify-center py-16">
          <p className="text-lg text-muted-foreground">
            Failed to load dashboard data
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Dashboard</h1>
        <p className="text-muted-foreground">
          Overview of your projects and tasks
        </p>
      </div>

      {/* Stats Overview */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatsCard
          title="Total Projects"
          value={stats.totalProjects}
          icon={FolderKanban}
          description={`${stats.ownedProjects} owned, ${stats.collaboratingProjects} collaborating`}
        />
        <StatsCard
          title="Total Tasks"
          value={stats.totalTasks}
          icon={ListTodo}
          description={`Across all projects`}
        />
        <StatsCard
          title="Tasks Assigned"
          value={stats.tasksAssignedToUser}
          icon={Users}
          description="Assigned to you"
        />
        <StatsCard
          title="Completed"
          value={stats.tasksByStatus.done}
          icon={CheckCircle2}
          description={`${stats.tasksByStatus.done} of ${stats.totalTasks} tasks`}
        />
      </div>

      {/* Charts */}
      <div className="grid gap-6 md:grid-cols-2">
        <TaskDistributionChart tasksByStatus={stats.tasksByStatus} />
      </div>

      {/* Recent Activity & Actions */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <RecentProjects projects={stats.recentActivity.recentProjects} />
        <RecentTasks tasks={stats.recentActivity.recentTasks} />
        <QuickActions />
      </div>
    </div>
  );
}
