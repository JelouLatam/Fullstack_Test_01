import { useState, useEffect } from "react";
import {
  DndContext,
  type DragEndEvent,
  DragOverlay,
  type DragStartEvent,
  closestCorners,
  useDroppable,
} from "@dnd-kit/core";
import {
  SortableContext,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { type Task, TaskStatus } from "@/types/task";
import { TaskCard } from "./task-card";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useUpdateTask } from "@/hooks/use-tasks";

interface KanbanBoardProps {
  tasks: Task[];
  onEdit: (task: Task) => void;
  onDelete: (taskId: number) => void;
}

interface Column {
  id: string;
  title: string;
  status: Task["status"];
}

const columns: Column[] = [
  { id: TaskStatus.PENDING, title: "Pendiente", status: TaskStatus.PENDING },
  {
    id: TaskStatus.IN_PROGRESS,
    title: "En Progreso",
    status: TaskStatus.IN_PROGRESS,
  },
  { id: TaskStatus.DONE, title: "Completada", status: TaskStatus.DONE },
];

function SortableTask({
  task,
  onEdit,
  onDelete,
}: {
  task: Task;
  onEdit: (task: Task) => void;
  onDelete: (id: number) => void;
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: task.id,
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <div ref={setNodeRef} style={style} {...attributes}>
      <TaskCard 
        task={task} 
        onEdit={onEdit} 
        onDelete={onDelete} 
        dragHandleProps={listeners}
      />
    </div>
  );
}

function DroppableColumn({
  column,
  tasks,
  onEdit,
  onDelete,
}: {
  column: Column;
  tasks: Task[];
  onEdit: (task: Task) => void;
  onDelete: (id: number) => void;
}) {
  const { setNodeRef } = useDroppable({
    id: column.status,
  });

  return (
    <Card className="flex flex-col h-[calc(100vh-16rem)]">
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          {column.title}
          <span className="text-sm font-normal text-muted-foreground">
            {tasks.length}
          </span>
        </CardTitle>
      </CardHeader>
      <CardContent className="flex-1 overflow-hidden p-3" ref={setNodeRef}>
        <SortableContext
          items={tasks.map((t) => t.id)}
          strategy={verticalListSortingStrategy}
        >
          <ScrollArea className="h-full pr-4">
            <div className="space-y-3">
              {tasks.map((task) => (
                <SortableTask
                  key={task.id}
                  task={task}
                  onEdit={onEdit}
                  onDelete={onDelete}
                />
              ))}
            </div>
          </ScrollArea>
        </SortableContext>
      </CardContent>
    </Card>
  );
}

export function KanbanBoard({ tasks, onEdit, onDelete }: KanbanBoardProps) {
  const [activeTask, setActiveTask] = useState<Task | null>(null);
  const [optimisticTasks, setOptimisticTasks] = useState<Task[]>(tasks);
  const updateTaskMutation = useUpdateTask(activeTask?.id || 0);

  // Sincronizar optimisticTasks con tasks cuando cambien desde el servidor
  useEffect(() => {
    setOptimisticTasks(tasks);
  }, [tasks]);

  const handleDragStart = (event: DragStartEvent) => {
    const task = optimisticTasks.find((t) => t.id === event.active.id);
    setActiveTask(task || null);
  };

  const handleDragEnd = async (event: DragEndEvent) => {
    const { over } = event;
    const task = activeTask;

    if (!over || !task) {
      setActiveTask(null);
      return;
    }

    const newStatus = over.id as Task["status"];

    if (task.status === newStatus) {
      setActiveTask(null);
      return;
    }

    // Actualización optimista de la UI
    setOptimisticTasks((prevTasks) =>
      prevTasks.map((t) =>
        t.id === task.id ? { ...t, status: newStatus } : t
      )
    );

    try {
      await updateTaskMutation.mutateAsync({ status: newStatus });
    } catch (error) {
      console.error("Failed to update task status", error);
      // Revertir el cambio optimista en caso de error
      setOptimisticTasks(tasks);
    } finally {
      setActiveTask(null);
    }
  };

  return (
    <DndContext
      collisionDetection={closestCorners}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {columns.map((column) => {
          const columnTasks = optimisticTasks.filter(
            (task) => task.status === column.status
          );

          return (
            <DroppableColumn
              key={column.id}
              column={column}
              tasks={columnTasks}
              onEdit={onEdit}
              onDelete={onDelete}
            />
          );
        })}
      </div>

      <DragOverlay>
        {activeTask ? (
          <TaskCard task={activeTask} onEdit={() => {}} onDelete={() => {}} />
        ) : null}
      </DragOverlay>
    </DndContext>
  );
}