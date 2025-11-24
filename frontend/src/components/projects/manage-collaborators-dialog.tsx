import { useState } from "react";
import { Users, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import {
  useCollaborators,
  useAddCollaborator,
  useRemoveCollaborator,
} from "@/hooks/use-projects";
import { formatDistanceToNow } from "date-fns";

interface ManageCollaboratorsDialogProps {
  projectId: number;
  isOwner: boolean;
}

export function ManageCollaboratorsDialog({
  projectId,
  isOwner,
}: ManageCollaboratorsDialogProps) {
  const [open, setOpen] = useState(false);
  const [userId, setUserId] = useState("");

  const { data: collaborators, isLoading } = useCollaborators(projectId);
  const addCollaborator = useAddCollaborator(projectId);
  const removeCollaborator = useRemoveCollaborator(projectId);

  const handleAdd = async () => {
    const id = parseInt(userId);
    if (isNaN(id)) return;

    await addCollaborator.mutateAsync(id);
    setUserId("");
  };

  const handleRemove = async (collabUserId: number) => {
    await removeCollaborator.mutateAsync(collabUserId);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm">
          <Users className="mr-2 h-4 w-4" />
          Collaborators
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Manage Collaborators</DialogTitle>
          <DialogDescription>
            Add or remove people from this project
          </DialogDescription>
        </DialogHeader>

        {isOwner && (
          <>
            <div className="space-y-2">
              <Label htmlFor="userId">Add Collaborator by User ID</Label>
              <div className="flex gap-2">
                <Input
                  id="userId"
                  type="number"
                  placeholder="Enter user ID"
                  value={userId}
                  onChange={(e) => setUserId(e.target.value)}
                />
                <Button
                  onClick={handleAdd}
                  disabled={!userId || addCollaborator.isPending}
                >
                  {addCollaborator.isPending ? "Adding..." : "Add"}
                </Button>
              </div>
            </div>
            <Separator />
          </>
        )}

        <div className="space-y-2">
          <Label>Current Collaborators ({collaborators?.length || 0})</Label>
          {isLoading ? (
            <p className="text-sm text-muted-foreground">Loading...</p>
          ) : collaborators && collaborators.length > 0 ? (
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {collaborators.map((collab) => (
                <div
                  key={collab.id}
                  className="flex items-center justify-between p-2 rounded-lg border"
                >
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">
                      {collab.name}
                    </p>
                    <p className="text-xs text-muted-foreground truncate">
                      {collab.email}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Added{" "}
                      {formatDistanceToNow(new Date(collab.addedAt), {
                        addSuffix: true,
                      })}
                    </p>
                  </div>
                  {isOwner && (
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleRemove(collab.id)}
                      disabled={removeCollaborator.isPending}
                    >
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">
              No collaborators yet
            </p>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
