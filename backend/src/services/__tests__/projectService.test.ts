import { AppDataSource } from "../../config/database";
import { Project } from "../../models/Project";
import { ProjectCollaborator } from "../../models/ProjectCollaborator";
import {
  createProject,
  getProjectById,
  updateProject,
  deleteProject,
} from "../projectService";

// Mock dependencies
jest.mock("../../config/database");

const mockProjectRepository = {
  create: jest.fn(),
  save: jest.fn(),
  findOne: jest.fn(),
  remove: jest.fn(),
  createQueryBuilder: jest.fn(),
};

const mockCollaboratorRepository = {
  create: jest.fn(),
  save: jest.fn(),
  findOne: jest.fn(),
  remove: jest.fn(),
};

const mockTransaction = jest.fn((callback) => {
  return callback({
    getRepository: (entity: unknown) => {
      if (entity === Project) return mockProjectRepository;
      if (entity === ProjectCollaborator) return mockCollaboratorRepository;
      return {};
    },
  });
});

(AppDataSource.transaction as jest.Mock) = jest.fn(mockTransaction);
(AppDataSource.getRepository as jest.Mock) = jest.fn((entity: unknown) => {
  if (entity === Project) return mockProjectRepository;
  if (entity === ProjectCollaborator) return mockCollaboratorRepository;
  return {};
});

describe("ProjectService", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("createProject", () => {
    it("should create a new project successfully", async () => {
      const projectData = {
        name: "Test Project",
        description: "Test Description",
        userId: "user-id",
      };

      const mockProject = {
        id: "project-id",
        name: projectData.name,
        description: projectData.description,
        createdById: projectData.userId,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockProjectRepository.create.mockReturnValue(mockProject);
      mockProjectRepository.save.mockResolvedValue(mockProject);
      mockCollaboratorRepository.create.mockReturnValue({
        projectId: mockProject.id,
        userId: projectData.userId,
        role: "owner",
      });
      mockCollaboratorRepository.save.mockResolvedValue({});
      // Mock para el findOne que carga relaciones después de crear
      mockProjectRepository.findOne.mockResolvedValue({
        ...mockProject,
        creator: { id: projectData.userId, name: "Test User" },
        collaborators: [{ userId: projectData.userId, role: "owner" }],
      });

      const result = await createProject(projectData, "ADMIN");

      expect(result).toHaveProperty("id", "project-id");
      expect(result.name).toBe(projectData.name);
      expect(mockProjectRepository.create).toHaveBeenCalled();
      expect(mockProjectRepository.save).toHaveBeenCalled();
      expect(mockCollaboratorRepository.create).toHaveBeenCalled();
    });
  });

  describe("getProjectById", () => {
    it("should return project if user is owner", async () => {
      const projectId = "project-id";
      const userId = "user-id";

      const mockCollaborator = {
        projectId,
        userId,
        role: "owner",
      };

      const mockProject = {
        id: projectId,
        name: "Test Project",
        createdById: userId,
        collaborators: [
          {
            userId: userId,
            role: "owner",
          },
        ],
      };

      mockCollaboratorRepository.findOne.mockResolvedValue(mockCollaborator);
      mockProjectRepository.findOne.mockResolvedValue(mockProject);

      const result = await getProjectById(projectId, userId);

      expect(result).toEqual(mockProject);
      expect(mockCollaboratorRepository.findOne).toHaveBeenCalled();
      expect(mockProjectRepository.findOne).toHaveBeenCalled();
    });

    it("should return project if user is collaborator", async () => {
      const projectId = "project-id";
      const userId = "collaborator-id";

      const mockCollaborator = {
        projectId,
        userId,
        role: "collaborator",
      };

      const mockProject = {
        id: projectId,
        name: "Test Project",
        createdById: "other-user-id",
        collaborators: [
          {
            userId: userId,
            role: "collaborator",
          },
        ],
      };

      mockCollaboratorRepository.findOne.mockResolvedValue(mockCollaborator);
      mockProjectRepository.findOne.mockResolvedValue(mockProject);

      const result = await getProjectById(projectId, userId);

      expect(result).toEqual(mockProject);
    });

    it("should throw error if user has no access", async () => {
      const projectId = "project-id";
      const userId = "unauthorized-user-id";

      mockCollaboratorRepository.findOne.mockResolvedValue(null);

      await expect(getProjectById(projectId, userId)).rejects.toThrow(
        "No tienes permisos"
      );
    });

    it("should throw error if project not found", async () => {
      const projectId = "non-existent-id";
      const userId = "user-id";

      const mockCollaborator = {
        projectId,
        userId,
        role: "owner",
      };

      mockCollaboratorRepository.findOne.mockResolvedValue(mockCollaborator);
      mockProjectRepository.findOne.mockResolvedValue(null);

      await expect(getProjectById(projectId, userId)).rejects.toThrow(
        "Proyecto no encontrado"
      );
    });

  });

  describe("updateProject", () => {
    it("should update project if user is owner", async () => {
      const projectId = "project-id";
      const userId = "user-id";
      const updateData = {
        name: "Updated Project",
        description: "Updated Description",
      };

      const mockProject = {
        id: projectId,
        name: "Original Project",
        description: "Original Description",
        createdById: userId,
        collaborators: [
          {
            userId: userId,
            role: "owner",
          },
        ],
      };

      // Mock isProjectOwner check
      const mockOwnerCollaborator = {
        projectId,
        userId,
        role: "owner",
      };
      mockCollaboratorRepository.findOne.mockResolvedValue(mockOwnerCollaborator);
      mockProjectRepository.findOne.mockResolvedValue(mockProject);
      mockProjectRepository.save.mockResolvedValue({
        ...mockProject,
        ...updateData,
      });

      const result = await updateProject(projectId, userId, "USER", updateData);

      expect(result.name).toBe(updateData.name);
      expect(mockProjectRepository.save).toHaveBeenCalled();
    });

    it("should throw error if user is not owner", async () => {
      const projectId = "project-id";
      const userId = "collaborator-id";
      const updateData = {
        name: "Updated Project",
      };

      // Mock isProjectOwner check - returns null (not owner)
      mockCollaboratorRepository.findOne.mockResolvedValue(null);

      await expect(updateProject(projectId, userId, "USER", updateData)).rejects.toThrow(
        "No tienes permisos"
      );
    });
  });

  describe("deleteProject", () => {
    it("should delete project if user is owner", async () => {
      const projectId = "project-id";
      const userId = "user-id";

      const mockProject = {
        id: projectId,
        name: "Test Project",
        createdById: userId,
      };

      // Mock isProjectOwner check
      const mockOwnerCollaborator = {
        projectId,
        userId,
        role: "owner",
      };
      mockCollaboratorRepository.findOne.mockResolvedValue(mockOwnerCollaborator);
      mockProjectRepository.findOne.mockResolvedValue(mockProject);
      mockProjectRepository.remove.mockResolvedValue(mockProject);

      await deleteProject(projectId, userId, "USER");

      expect(mockProjectRepository.remove).toHaveBeenCalled();
    });

    it("should throw error if user is not owner", async () => {
      const projectId = "project-id";
      const userId = "collaborator-id";

      // Mock isProjectOwner check - returns null (not owner)
      mockCollaboratorRepository.findOne.mockResolvedValue(null);

      await expect(deleteProject(projectId, userId, "USER")).rejects.toThrow(
        "No tienes permisos"
      );
    });
  });
});

