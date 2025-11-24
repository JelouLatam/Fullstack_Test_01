import { TaskModel } from "../tasks/task.model";
import { UserModel } from "../users/user.model";
import { Types } from "mongoose";

export class ProjectStatsService {
  async getStats(projectId: string, userId: string) {
    const pid = new Types.ObjectId(projectId);

    const project = await TaskModel.db
      .collection("projects")
      .findOne({ _id: pid });

    if (!project) throw new Error("Project not found");

    const isMember =
      project.owner.toString() === userId ||
      project.collaborators.map((c: any) => c.toString()).includes(userId);

    if (!isMember) throw new Error("Unauthorized");

    const tasks = await TaskModel.find({ project: pid }).populate("assignedTo");

    const totalTasks = tasks.length;

    const byStatus = {
      todo: tasks.filter((t) => t.status === "todo").length,
      in_progress: tasks.filter((t) => t.status === "in_progress").length,
      completed: tasks.filter((t) => t.status === "completed").length,
    };

    const byPriority = {
      low: tasks.filter((t) => t.priority === "low").length,
      medium: tasks.filter((t) => t.priority === "medium").length,
      high: tasks.filter((t) => t.priority === "high").length,
    };

    const progressPercent =
      totalTasks === 0
        ? 0
        : Math.round((byStatus.completed / totalTasks) * 100);

    const upcomingDeadlines = tasks
      .filter((t) => t.dueDate)
      .sort(
        (a: any, b: any) =>
          new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime()
      )
      .slice(0, 5);

    const assigneeCount: Record<string, number> = {};

    tasks.forEach((t) => {
      if (t.assignedTo) {
        const key = t.assignedTo._id.toString();
        assigneeCount[key] = (assigneeCount[key] || 0) + 1;
      }
    });

    let topAssignee: any = null;

    if (Object.keys(assigneeCount).length > 0) {
      const max = Object.entries(assigneeCount).sort((a, b) => b[1] - a[1])[0];

      const user = await UserModel.findById(max[0]);
      topAssignee = { user, count: max[1] };
    }

    return {
      totalTasks,
      byStatus,
      byPriority,
      progressPercent,
      upcomingDeadlines,
      topAssignee,
    };
  }
}
