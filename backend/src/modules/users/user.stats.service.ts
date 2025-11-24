import { ProjectModel } from "../../modules/projects/project.model";
import { TaskModel } from "../../modules/tasks/task.model";
import { Types } from "mongoose";

export class UserStatsService {
  async getStats(userId: string) {
    const uid = new Types.ObjectId(userId);

    const totalProjects = await ProjectModel.countDocuments({
      $or: [{ owner: uid }, { collaborators: uid }],
    });

    const myTasks = await TaskModel.find({ assignedTo: uid });

    const totalMyTasks = myTasks.length;

    const tasksByStatus = {
      todo: myTasks.filter((t) => t.status === "todo").length,
      in_progress: myTasks.filter((t) => t.status === "in_progress").length,
      completed: myTasks.filter((t) => t.status === "completed").length,
    };

    const tasksByPriority = {
      low: myTasks.filter((t) => t.priority === "low").length,
      medium: myTasks.filter((t) => t.priority === "medium").length,
      high: myTasks.filter((t) => t.priority === "high").length,
    };

    const progressPercent =
      totalMyTasks === 0
        ? 0
        : Math.round((tasksByStatus.completed / totalMyTasks) * 100);

    return {
      totalProjects,
      totalMyTasks,
      tasksByStatus,
      tasksByPriority,
      progressPercent,
    };
  }
}
