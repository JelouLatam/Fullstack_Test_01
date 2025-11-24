import { AppDataSource } from "../config/database";
import { Project } from "../models/Project";
import { ProjectCollaborator } from "../models/ProjectCollaborator";
import { Task } from "../models/Task";
import { User } from "../models/User";
import { Errors } from "../utils/errors";
import { COLLABORATOR_ROLE, PAGINATION } from "../config/constants";
import {
  canViewAllProjects,
  canCreateProject,
  canManageProject,
  canManageCollaboratorsAnyProject,
} from "../utils/permissions";
import type { UserRole } from "../config/constants";
import { sendCollaboratorInvitationEmail } from "./emailService";

export interface CreateProjectData {
  name: string;
  description?: string;
  userId: string;
}

export interface UpdateProjectData {
  name?: string;
  description?: string;
}

export interface PaginatedProjects {
  data: Project[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export const createProject = async (
  data: CreateProjectData,
  userRole: UserRole
): Promise<Project> => {
  if (!canCreateProject(userRole)) {
    throw Errors.FORBIDDEN();
  }

  return await AppDataSource.transaction(async (transactionalEntityManager) => {
    const projectRepository = transactionalEntityManager.getRepository(Project);
    const collaboratorRepository =
      transactionalEntityManager.getRepository(ProjectCollaborator);

    const project = projectRepository.create({
      name: data.name.trim(),
      description: data.description?.trim(),
      createdById: data.userId,
    });

    const savedProject = await projectRepository.save(project);

    const ownerCollaborator = collaboratorRepository.create({
      projectId: savedProject.id,
      userId: data.userId,
      role: COLLABORATOR_ROLE.OWNER,
    });

    await collaboratorRepository.save(ownerCollaborator);

    const projectWithRelations = await projectRepository.findOne({
      where: { id: savedProject.id },
      relations: ["creator", "collaborators", "collaborators.user"],
    });

    if (!projectWithRelations) {
      throw Errors.NOT_FOUND("Proyecto");
    }

    return projectWithRelations;
  });
};

export interface ProjectFilters {
  search?: string;
  role?: "owner" | "collaborator";
  minCollaborators?: number;
  dateFrom?: string;
  dateTo?: string;
}

export interface ProjectSortOptions {
  field?: "name" | "createdAt" | "updatedAt" | "collaborators";
  order?: "ASC" | "DESC";
}

export const getUserProjects = async (
  userId: string,
  userRole: UserRole,
  page: number = PAGINATION.DEFAULT_PAGE,
  limit: number = PAGINATION.DEFAULT_LIMIT,
  filters?: ProjectFilters,
  sortOptions?: ProjectSortOptions
): Promise<PaginatedProjects> => {
  const projectRepository = AppDataSource.getRepository(Project);
  const collaboratorRepository =
    AppDataSource.getRepository(ProjectCollaborator);

  let projectIds: string[] = [];

  if (canViewAllProjects(userRole)) {
    const allProjects = await projectRepository.find({
      select: ["id"],
    });
    projectIds = allProjects.map((p) => p.id);
  } else {
    const collaborators = await collaboratorRepository.find({
      where: { userId },
      select: ["projectId", "role"],
    });

    projectIds = collaborators.map((c) => c.projectId);

    if (filters?.role) {
      const filteredCollaborators = collaborators.filter(
        (c) => c.role === filters.role
      );
      projectIds = filteredCollaborators.map((c) => c.projectId);
    }
  }

  if (projectIds.length === 0) {
    return {
      data: [],
      total: 0,
      page,
      limit,
      totalPages: 0,
    };
  }

  const sortField = sortOptions?.field || "updatedAt";
  const sortOrder = sortOptions?.order || "DESC";

  const needsGroupBy =
    sortField === "collaborators" || filters?.minCollaborators !== undefined;

  const queryBuilder = projectRepository
    .createQueryBuilder("project")
    .leftJoinAndSelect("project.creator", "creator")
    .where("project.id IN (:...projectIds)", { projectIds });

  if (!needsGroupBy) {
    queryBuilder
      .leftJoinAndSelect("project.collaborators", "collaborators")
      .leftJoinAndSelect("collaborators.user", "collaboratorUser");
  } else {
    queryBuilder.leftJoin("project.collaborators", "collaborators");
  }

  if (filters?.search) {
    queryBuilder.andWhere(
      "(project.name LIKE :search OR project.description LIKE :search)",
      { search: `%${filters.search}%` }
    );
  }

  if (filters?.dateFrom) {
    queryBuilder.andWhere("project.createdAt >= :dateFrom", {
      dateFrom: filters.dateFrom,
    });
  }
  if (filters?.dateTo) {
    queryBuilder.andWhere("project.createdAt <= :dateTo", {
      dateTo: filters.dateTo,
    });
  }

  if (needsGroupBy) {
    const countQuery = projectRepository
      .createQueryBuilder("project")
      .leftJoin("project.collaborators", "collaborators")
      .where("project.id IN (:...projectIds)", { projectIds });

    if (filters?.search) {
      countQuery.andWhere(
        "(project.name LIKE :search OR project.description LIKE :search)",
        { search: `%${filters.search}%` }
      );
    }
    if (filters?.dateFrom) {
      countQuery.andWhere("project.createdAt >= :dateFrom", {
        dateFrom: filters.dateFrom,
      });
    }
    if (filters?.dateTo) {
      countQuery.andWhere("project.createdAt <= :dateTo", {
        dateTo: filters.dateTo,
      });
    }

    countQuery.groupBy("project.id");

    if (filters?.minCollaborators !== undefined) {
      countQuery.having("COUNT(collaborators.userId) >= :minCollaborators", {
        minCollaborators: filters.minCollaborators,
      });
    }

    const total = await countQuery.getCount();

    queryBuilder
      .addSelect("COUNT(collaborators.userId)", "collaboratorsCount")
      .groupBy("project.id")
      .addGroupBy("creator.id")
      .addGroupBy("project.name")
      .addGroupBy("project.description")
      .addGroupBy("project.createdById")
      .addGroupBy("project.createdAt")
      .addGroupBy("project.updatedAt");

    if (filters?.minCollaborators !== undefined) {
      queryBuilder.having("COUNT(collaborators.userId) >= :minCollaborators", {
        minCollaborators: filters.minCollaborators,
      });
    }

    if (sortField === "collaborators") {
      queryBuilder.orderBy("collaboratorsCount", sortOrder);
    } else if (sortField === "name") {
      queryBuilder.orderBy("project.name", sortOrder);
    } else {
      queryBuilder.orderBy(`project.${sortField}`, sortOrder);
    }

    const data = await queryBuilder
      .skip((page - 1) * limit)
      .take(limit)
      .getMany();

    if (data.length > 0) {
      const projectIds = data.map((p) => p.id);
      const projectsWithCollaborators = await projectRepository
        .createQueryBuilder("project")
        .leftJoinAndSelect("project.collaborators", "collaborators")
        .leftJoinAndSelect("collaborators.user", "collaboratorUser")
        .where("project.id IN (:...projectIds)", { projectIds })
        .getMany();

      const projectsMap = new Map(
        projectsWithCollaborators.map((p) => [p.id, p])
      );
      data.forEach((project) => {
        const projectWithCollaborators = projectsMap.get(project.id);
        if (projectWithCollaborators) {
          project.collaborators = projectWithCollaborators.collaborators;
        }
      });
    }

    return {
      data,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  } else {
    if (sortField === "name") {
      queryBuilder.orderBy("project.name", sortOrder);
    } else {
      queryBuilder.orderBy(`project.${sortField}`, sortOrder);
    }

    const [data, total] = await queryBuilder
      .skip((page - 1) * limit)
      .take(limit)
      .getManyAndCount();

    return {
      data,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }
};

/**
 * Obtiene un proyecto por ID
 */
export const getProjectById = async (
  projectId: string,
  userId: string
): Promise<Project> => {
  const projectRepository = AppDataSource.getRepository(Project);
  const collaboratorRepository =
    AppDataSource.getRepository(ProjectCollaborator);

  const collaborator = await collaboratorRepository.findOne({
    where: { projectId, userId },
  });

  if (!collaborator) {
    throw Errors.FORBIDDEN();
  }

  const project = await projectRepository.findOne({
    where: { id: projectId },
    relations: ["creator", "collaborators", "collaborators.user", "tasks"],
  });

  if (!project) {
    throw Errors.NOT_FOUND("Proyecto");
  }

  return project;
};

/**
 * Verifica si el usuario es owner del proyecto
 */
export const isProjectOwner = async (
  projectId: string,
  userId: string
): Promise<boolean> => {
  const collaboratorRepository =
    AppDataSource.getRepository(ProjectCollaborator);

  const collaborator = await collaboratorRepository.findOne({
    where: {
      projectId,
      userId,
      role: COLLABORATOR_ROLE.OWNER,
    },
  });

  return !!collaborator;
};

export const updateProject = async (
  projectId: string,
  userId: string,
  userRole: UserRole,
  data: UpdateProjectData
): Promise<Project> => {
  const projectRepository = AppDataSource.getRepository(Project);

  const canManage = await canManageProject(projectId, userId, userRole);
  if (!canManage) {
    throw Errors.FORBIDDEN();
  }

  const project = await projectRepository.findOne({
    where: { id: projectId },
  });

  if (!project) {
    throw Errors.NOT_FOUND("Proyecto");
  }

  if (data.name !== undefined) {
    project.name = data.name.trim();
  }
  if (data.description !== undefined) {
    project.description = data.description?.trim();
  }

  await projectRepository.save(project);

  const updatedProject = await projectRepository.findOne({
    where: { id: projectId },
    relations: ["creator", "collaborators", "collaborators.user"],
  });

  if (!updatedProject) {
    throw Errors.NOT_FOUND("Proyecto");
  }

  return updatedProject;
};

export const deleteProject = async (
  projectId: string,
  userId: string,
  userRole: UserRole
): Promise<void> => {
  const projectRepository = AppDataSource.getRepository(Project);

  const canManage = await canManageProject(projectId, userId, userRole);
  if (!canManage) {
    throw Errors.FORBIDDEN();
  }

  const project = await projectRepository.findOne({
    where: { id: projectId },
  });

  if (!project) {
    throw Errors.NOT_FOUND("Proyecto");
  }

  await projectRepository.remove(project);
};

export const addCollaborator = async (
  projectId: string,
  userId: string,
  userRole: UserRole,
  collaboratorEmail: string
): Promise<ProjectCollaborator> => {
  const projectRepository = AppDataSource.getRepository(Project);
  const userRepository = AppDataSource.getRepository(User);
  const collaboratorRepository =
    AppDataSource.getRepository(ProjectCollaborator);

  if (canManageCollaboratorsAnyProject(userRole)) {
  } else {
    throw Errors.BAD_REQUEST("No tienes permisos para gestionar colaboradores");
  }

  const project = await projectRepository.findOne({
    where: { id: projectId },
  });
  if (!project) {
    throw Errors.NOT_FOUND("Proyecto");
  }

  const addedByUser = await userRepository.findOne({
    where: { id: userId },
    select: ["id", "name", "email"],
  });
  if (!addedByUser) {
    throw Errors.NOT_FOUND("Usuario que agrega");
  }

  const user = await userRepository.findOne({
    where: { email: collaboratorEmail.toLowerCase() },
  });
  if (!user) {
    throw Errors.NOT_FOUND("Usuario");
  }

  if (user.id === userId) {
    throw Errors.BAD_REQUEST("No puedes agregarte a ti mismo como colaborador");
  }

  const existingCollaborator = await collaboratorRepository.findOne({
    where: { projectId, userId: user.id },
  });
  if (existingCollaborator) {
    throw Errors.CONFLICT("El usuario ya es colaborador de este proyecto");
  }

  const collaborator = collaboratorRepository.create({
    projectId,
    userId: user.id,
    role: COLLABORATOR_ROLE.COLLABORATOR,
  });

  await collaboratorRepository.save(collaborator);

  const collaboratorWithRelations = await collaboratorRepository.findOne({
    where: { projectId, userId: user.id },
    relations: ["user", "project"],
  });

  if (!collaboratorWithRelations) {
    throw Errors.NOT_FOUND("Colaborador");
  }

  try {
    await sendCollaboratorInvitationEmail(
      user.email,
      user.name,
      project.name,
      addedByUser.name,
      projectId
    );
  } catch (error) {
    // No lanzar error
  }

  return collaboratorWithRelations;
};

export const removeCollaborator = async (
  projectId: string,
  userId: string,
  userRole: UserRole,
  collaboratorUserId: string
): Promise<void> => {
  const collaboratorRepository =
    AppDataSource.getRepository(ProjectCollaborator);

  if (canManageCollaboratorsAnyProject(userRole)) {
  } else {
    throw Errors.BAD_REQUEST("No tienes permisos para gestionar colaboradores");
  }

  const collaborator = await collaboratorRepository.findOne({
    where: {
      projectId,
      userId: collaboratorUserId,
    },
  });

  if (!collaborator) {
    throw Errors.NOT_FOUND("Colaborador");
  }

  if (collaborator.role === COLLABORATOR_ROLE.OWNER) {
    throw Errors.BAD_REQUEST("No puedes remover al propietario del proyecto");
  }

  const taskRepository = AppDataSource.getRepository(Task);
  await taskRepository
    .createQueryBuilder()
    .update(Task)
    .set({ assignedToId: () => "NULL" } as Record<string, () => string>)
    .where("projectId = :projectId", { projectId })
    .andWhere("assignedToId = :collaboratorUserId", { collaboratorUserId })
    .execute();

  await collaboratorRepository.remove(collaborator);
};
