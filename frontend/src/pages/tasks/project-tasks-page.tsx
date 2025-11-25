import { useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { useTasks, useDeleteTask } from "@/hooks/use-tasks";
import { useProject } from "@/hooks/use-projects";
import { CreateTaskDialog } from "@/components/tasks/create-task-dialog";
import { EditTaskDialog } from "@/components/tasks/edit-task-dialog";
import { KanbanBoard } from "@/components/tasks/kanban-board";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { ArrowLeft, X } from "lucide-react";
import { TaskPriority, TaskStatus, type Task } from "@/types/task";

export function ProjectTasksPage() {
  const { projectId } = useParams<{ projectId: string }>();
  const navigate = useNavigate();
  const [filters, setFilters] = useState<{
    status?: string;
    priority?: string;
  }>({});
  const [editTask, setEditTask] = useState<Task | null>(null);
  const [deleteTaskId, setDeleteTaskId] = useState<number | null>(null);

  const { data: project, isLoading: projectLoading } = useProject(
    Number(projectId)
  );
  const { data: tasks, isLoading: tasksLoading } = useTasks({
    projectId: Number(projectId),
    ...filters,
  });
  const deleteTask = useDeleteTask();

  const handleClearFilters = () => {
    setFilters({});
  };

  const handleDelete = async () => {
    if (!deleteTaskId) return;
    await deleteTask.mutateAsync(deleteTaskId);
    setDeleteTaskId(null);
  };

  if (projectLoading || tasksLoading) {
    return (
      <div>
        <Skeleton className="h-10 w-64 mb-6" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-[600px]" />
          ))}
        </div>
      </div>
    );
  }

  if (!project) {
    return (
      <div className="flex flex-col items-center justify-center py-16">
        <p className="text-lg text-muted-foreground mb-4">Project not found</p>
        <Button onClick={() => navigate("/projects")}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Projects
        </Button>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-6">
        <Link to="/projects">
          <Button variant="ghost" size="sm" className="mb-4">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Projects
          </Button>
        </Link>
        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-3xl font-bold">{project.name}</h1>
            <p className="text-muted-foreground mt-1">
              {project.description || "Manage tasks for this project"}
            </p>
          </div>
          <CreateTaskDialog defaultProjectId={Number(projectId)} />
        </div>
      </div>

      <div className="mb-6 flex flex-wrap gap-4 items-end">
        <div className="flex-1 min-w-[200px]">
          <Label>Status</Label>
          <Select
            value={filters.status || "all"}
            onValueChange={(value) =>
              setFilters((prev) => ({
                ...prev,
                status: value === "all" ? undefined : value,
              }))
            }
          >
            <SelectTrigger>
              <SelectValue placeholder="All statuses" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All statuses</SelectItem>
              <SelectItem value={TaskStatus.PENDING}>Pendiente</SelectItem>
              <SelectItem value={TaskStatus.IN_PROGRESS}>En Progreso</SelectItem>
              <SelectItem value={TaskStatus.DONE}>Completada</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="flex-1 min-w-[200px]">
          <Label>Priority</Label>
          <Select
            value={filters.priority || "all"}
            onValueChange={(value) =>
              setFilters((prev) => ({
                ...prev,
                priority: value === "all" ? undefined : value,
              }))
            }
          >
            <SelectTrigger>
              <SelectValue placeholder="All priorities" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All priorities</SelectItem>
              <SelectItem value={TaskPriority.LOW}>Baja</SelectItem>
              <SelectItem value={TaskPriority.MEDIUM}>Media</SelectItem>
              <SelectItem value={TaskPriority.HIGH}>Alta</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {(filters.status || filters.priority) && (
          <Button variant="outline" onClick={handleClearFilters}>
            <X className="mr-2 h-4 w-4" />
            Clear
          </Button>
        )}
      </div>

      {tasks && tasks.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 border-2 border-dashed rounded-lg">
          <p className="text-lg text-muted-foreground mb-4">No tasks found</p>
          <CreateTaskDialog defaultProjectId={Number(projectId)} />
        </div>
      ) : (
        <KanbanBoard
          tasks={tasks || []}
          onEdit={setEditTask}
          onDelete={setDeleteTaskId}
        />
      )}

      <EditTaskDialog
        task={editTask}
        open={!!editTask}
        onOpenChange={(open) => !open && setEditTask(null)}
      />

      <AlertDialog
        open={!!deleteTaskId}
        onOpenChange={(open) => !open && setDeleteTaskId(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Task</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this task? This action cannot be
              undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {deleteTask.isPending ? "Deleting..." : "Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
