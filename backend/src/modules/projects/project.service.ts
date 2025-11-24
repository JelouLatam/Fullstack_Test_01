import { Notification } from "../notifications/notification.service";
import { UserModel } from "../users/user.model";
import { ProjectModel } from "./project.model";
import { CreateProjectDTO, UpdateProjectDTO } from "./project.validation";
import { Types } from "mongoose";

export class ProjectService {
  async create(data: CreateProjectDTO, userId: string) {
    return ProjectModel.create({
      ...data,
      owner: userId,
      collaborators: [],
    });
  }

  async findOneById(id: string, userId: string) {
    const project = await ProjectModel.findById(id);

    if (!project) throw new Error("Project not found");

    const projectOwnerId = project.owner.toString();
    const collaboratorIds = project.collaborators.map((c) => c.toString());
    const isMember =
      projectOwnerId === userId || collaboratorIds.includes(userId);

    if (!isMember) throw new Error("Unauthorized");

    await project.populate([
      { path: "owner", select: "name email" },
      { path: "collaborators", select: "name email" },
    ]);

    return project;
  }

  async update(id: string, data: UpdateProjectDTO, userId: string) {
    const project = await ProjectModel.findById(id);
    if (!project) throw new Error("Project not found");

    if (project.owner.toString() !== userId)
      throw new Error("Only owner can update this project");

    Object.assign(project, data);

    return project.save();
  }

  async delete(id: string, userId: string) {
    const project = await ProjectModel.findById(id);
    if (!project) throw new Error("Project not found");

    if (project.owner.toString() !== userId)
      throw new Error("Only owner can delete this project");

    await project.deleteOne();
    return true;
  }

  async getAllProjects(params: {
    page?: number;
    limit?: number;
    search?: string;
    sort?: string;
    owner?: string;
    collaborator?: string;
  }) {
    const {
      page = 1,
      limit = 10,
      search = "",
      sort = "-createdAt",
      owner,
      collaborator,
    } = params;

    const query: any = {};

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: "i" } },
        { description: { $regex: search, $options: "i" } },
      ];
    }

    if (owner) {
      query.owner = owner;
    }

    if (collaborator) {
      query.collaborators = collaborator;
    }

    const skip = (page - 1) * limit;

    const sortQuery: any = {};
    if (sort.startsWith("-")) {
      sortQuery[sort.substring(1)] = -1;
    } else {
      sortQuery[sort] = 1;
    }

    const [projects, totalItems] = await Promise.all([
      ProjectModel.find(query)
        .populate("owner", "name email")
        .populate("collaborators", "name email")
        .skip(skip)
        .limit(limit)
        .sort(sortQuery),
      ProjectModel.countDocuments(query),
    ]);

    return {
      projects,
      page,
      limit,
      totalItems,
      totalPages: Math.ceil(totalItems / limit),
    };
  }

  async addCollaborator(
    projectId: string,
    ownerId: string,
    collaboratorEmail: string
  ) {
    const [project, user] = await Promise.all([
      ProjectModel.findById(projectId),
      UserModel.findOne({ email: collaboratorEmail }),
    ]);

    if (!project) throw new Error("Project not found");
    if (!user) throw new Error("User not found with that email");

    const projectOwnerId = project.owner.toString();
    const collaboratorId = user._id.toString();

    if (projectOwnerId !== ownerId) {
      throw new Error("Not authorized: Only the owner can add collaborators");
    }

    if (collaboratorId === ownerId) {
      throw new Error("Owner cannot be added as collaborator");
    }

    const collaboratorIds = project.collaborators.map((c) => c.toString());
    if (collaboratorIds.includes(collaboratorId)) {
      throw new Error("User is already a collaborator");
    }

    project.collaborators.push(user._id);
    await project.save();

    Notification.sendToUser(user._id.toString(), {
      type: "added_to_project",
      projectId,
      message: `Has sido agregado como colaborador en el proyecto "${project.name}"`,
      date: new Date(),
    });

    return project.populate([
      { path: "owner", select: "name email" },
      { path: "collaborators", select: "name email" },
    ]);
  }

  async removeCollaborator(
    projectId: string,
    ownerId: string,
    collaboratorId: string
  ) {
    const project = await ProjectModel.findById(projectId);
    if (!project) throw new Error("Project not found");

    const projectOwnerId = project.owner.toString();

    if (projectOwnerId !== ownerId) {
      throw new Error(
        "Not authorized: Only the owner can remove collaborators"
      );
    }

    const collaboratorIds = project.collaborators.map((c) => c.toString());
    if (!collaboratorIds.includes(collaboratorId)) {
      throw new Error("User is not a collaborator");
    }

    project.collaborators = project.collaborators.filter(
      (id) => id.toString() !== collaboratorId
    );
    await project.save();

    return project.populate([
      { path: "owner", select: "name email" },
      { path: "collaborators", select: "name email" },
    ]);
  }
}
