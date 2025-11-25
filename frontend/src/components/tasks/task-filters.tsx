import { useProjects } from "@/hooks/use-projects";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { X } from "lucide-react";

interface TaskFiltersProps {
  projectId?: number;
  status?: string;
  priority?: string;
  onProjectChange: (value?: number) => void;
  onStatusChange: (value?: string) => void;
  onPriorityChange: (value?: string) => void;
  onClear: () => void;
}

export function TaskFilters({
  projectId,
  status,
  priority,
  onProjectChange,
  onStatusChange,
  onPriorityChange,
  onClear,
}: TaskFiltersProps) {
  const { data: projectsData } = useProjects(1, 100);

  const hasFilters = projectId || status || priority;

  return (
    <div className="flex flex-wrap gap-4 items-end">
      <div className="flex-1 min-w-[200px]">
        <Label>Project</Label>
        <Select
          value={projectId?.toString() || "all"}
          onValueChange={(value) =>
            onProjectChange(value === "all" ? undefined : parseInt(value))
          }
        >
          <SelectTrigger>
            <SelectValue placeholder="All projects" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All projects</SelectItem>
            {projectsData?.projects.map((project) => (
              <SelectItem key={project.id} value={project.id.toString()}>
                {project.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="flex-1 min-w-[200px]">
        <Label>Status</Label>
        <Select
          value={status || "all"}
          onValueChange={(value) =>
            onStatusChange(value === "all" ? undefined : value)
          }
        >
          <SelectTrigger>
            <SelectValue placeholder="All statuses" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All statuses</SelectItem>
            <SelectItem value="pendiente">Pendiente</SelectItem>
            <SelectItem value="en progreso">En Progreso</SelectItem>
            <SelectItem value="completada">Completada</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="flex-1 min-w-[200px]">
        <Label>Priority</Label>
        <Select
          value={priority || "all"}
          onValueChange={(value) =>
            onPriorityChange(value === "all" ? undefined : value)
          }
        >
          <SelectTrigger>
            <SelectValue placeholder="All priorities" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All priorities</SelectItem>
            <SelectItem value="baja">Baja</SelectItem>
            <SelectItem value="media">Media</SelectItem>
            <SelectItem value="alta">Alta</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {hasFilters && (
        <Button variant="outline" onClick={onClear}>
          <X className="mr-2 h-4 w-4" />
          Clear
        </Button>
      )}
    </div>
  );
}
