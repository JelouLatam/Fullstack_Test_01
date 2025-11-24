import { TaskModel } from "./task.model";
import { ProjectModel } from "../projects/project.model";
import { CreateTaskDTO, UpdateTaskDTO } from "./task.validation";
import { UserModel } from "../users/user.model";
import { Notification } from "../notifications/notification.service";
import { Types } from "mongoose";

export class TaskService {
  private async checkPermissions(projectId: string, userId: string) {
    const project = await ProjectModel.findById(projectId);
    if (!project) throw new Error("Project not found");

    const isOwner = project.owner.toString() === userId;
    const isCollaborator = project.collaborators.map(String).includes(userId);

    return { project, isOwner, isCollaborator };
  }

  async create(data: CreateTaskDTO, userId: string) {
    const { project: projectId } = data;

    const { project, isOwner, isCollaborator } = await this.checkPermissions(
      projectId,
      userId
    );
    if (!isOwner && !isCollaborator) {
      throw new Error("Unauthorized: Only project members can create tasks");
    }

    if (data.assignedTo) {
      let assignedUser = await UserModel.findById(data.assignedTo).catch(
        () => null
      );

      if (!assignedUser) {
        assignedUser = await UserModel.findOne({ email: data.assignedTo });
      }

      if (!assignedUser) throw new Error("Assigned user not found");

      data.assignedTo = assignedUser._id.toString();
    }

    const task = await TaskModel.create({
      ...data,
      createdBy: userId,
    });

    return task.populate("assignedTo", "name email");
  }

  async getAll(projectId: string, query: any, userId: string) {
    const { isOwner, isCollaborator } = await this.checkPermissions(
      projectId,
      userId
    );

    if (!isOwner && !isCollaborator) {
      throw new Error("Unauthorized");
    }

    const {
      page = 1,
      limit = 10,
      search = "",
      q = "",
      status,
      priority,
      assignedTo,
      sort = "-createdAt",
    } = query;

    const filter: any = { project: projectId };

    const searchText = q || search;
    if (searchText) {
      filter.$or = [
        { title: { $regex: searchText, $options: "i" } },
        { description: { $regex: searchText, $options: "i" } },
      ];
    }

    if (status) filter.status = status;

    if (priority) filter.priority = priority;

    if (assignedTo) filter.assignedTo = assignedTo;

    const skip = (page - 1) * limit;

    const sortQuery: any = {};
    if (sort.startsWith("-")) {
      sortQuery[sort.substring(1)] = -1;
    } else {
      sortQuery[sort] = 1;
    }

    const [tasks, totalItems] = await Promise.all([
      TaskModel.find(filter)
        .populate("assignedTo", "name email")
        .skip(skip)
        .limit(limit)
        .sort(sortQuery),
      TaskModel.countDocuments(filter),
    ]);

    return {
      tasks,
      page,
      limit,
      totalItems,
      totalPages: Math.ceil(totalItems / limit),
    };
  }

  async getById(taskId: string, userId: string) {
    const task = await TaskModel.findById(taskId).populate(
      "assignedTo",
      "name email"
    );
    if (!task) throw new Error("Task not found");

    const { isOwner, isCollaborator } = await this.checkPermissions(
      task.project.toString(),
      userId
    );
    if (!isOwner && !isCollaborator) {
      throw new Error("Unauthorized");
    }

    return task;
  }

  async update(taskId: string, data: UpdateTaskDTO, userId: string) {
    const task = await TaskModel.findById(taskId);
    if (!task) throw new Error("Task not found");

    const { isOwner, isCollaborator } = await this.checkPermissions(
      task.project.toString(),
      userId
    );

    if (!isOwner && !isCollaborator) {
      throw new Error("Unauthorized");
    }

    if (
      data.status &&
      !isOwner &&
      !isCollaborator &&
      task.assignedTo?.toString() !== userId
    ) {
      throw new Error("Only the assigned user can update the task status");
    }

    if (data.assignedTo) {
      let assigned = await UserModel.findById(data.assignedTo).catch(
        () => null
      );

      if (!assigned) {
        assigned = await UserModel.findOne({ email: data.assignedTo });
      }

      if (!assigned) throw new Error("Assigned user not found");

      data.assignedTo = assigned._id.toString();
    }

    const previousStatus = task.status;
    Object.assign(task, data);

    await task.save();
    const updatedTask = await task.populate("assignedTo", "name email");

    if (data.assignedTo) {
      Notification.sendToUser(data.assignedTo, {
        type: "task_assigned",
        taskId: updatedTask._id,
        projectId: updatedTask.project,
        message: `You have been assigned the task "${updatedTask.title}"`,
        date: new Date(),
      });
    }

    if (
      data.status &&
      data.status !== previousStatus &&
      updatedTask.assignedTo
    ) {
      const assignedUserId =
        typeof updatedTask.assignedTo === "object" &&
        updatedTask.assignedTo !== null
          ? (updatedTask.assignedTo as any)._id.toString()
          : (updatedTask.assignedTo as any).toString();

      Notification.sendToUser(assignedUserId, {
        type: "task_updated",
        taskId: updatedTask._id,
        status: updatedTask.status,
        message: `The status of task "${updatedTask.title}" changed to "${updatedTask.status}"`,
        date: new Date(),
      });
    }

    return updatedTask;
  }

  async delete(taskId: string, userId: string) {
    const task = await TaskModel.findById(taskId);
    if (!task) throw new Error("Task not found");

    const { isOwner } = await this.checkPermissions(
      task.project.toString(),
      userId
    );

    if (!isOwner) {
      throw new Error("Only the project owner can delete tasks");
    }

    await task.deleteOne();
    return true;
  }

  async assignTask(
    taskId: string,
    userToAssign: string,
    currentUserId: string
  ) {
    const task = await TaskModel.findById(taskId);
    if (!task) throw new Error("Task not found");

    const project = await ProjectModel.findById(task.project);
    if (!project) throw new Error("Project not found");

    const isMember =
      project.owner.toString() === currentUserId ||
      project.collaborators.map((c) => c.toString()).includes(currentUserId);

    if (!isMember) throw new Error("Unauthorized");

    const isAssignable =
      project.owner.toString() === userToAssign ||
      project.collaborators.map((c) => c.toString()).includes(userToAssign);
    if (!isAssignable)
      throw new Error("Selected user is not part of the project");

    task.assignedTo = new Types.ObjectId(userToAssign);
    await task.save();

    return task;
  }
}
