import swaggerJSDoc from "swagger-jsdoc";

const options: swaggerJSDoc.OAS3Options = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "Project Manager API",
      version: "1.0.0",
      description:
        "Complete API documentation for the project and task management platform. Includes authentication, user management, projects, tasks, and real-time notifications via Socket.IO.",
      contact: {
        name: "API Support",
        email: "support@projectmanager.com",
      },
    },
    servers: [
      {
        url:
          process.env.API_URL || `http://localhost:${process.env.PORT || 3000}`,
        description: process.env.NODE_ENV || "development",
      },
    ],
    tags: [
      {
        name: "Auth",
        description: "Authentication endpoints",
      },
      {
        name: "Users",
        description: "User management endpoints",
      },
      {
        name: "Projects",
        description: "Project management endpoints",
      },
      {
        name: "Tasks",
        description: "Task management endpoints",
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: "http",
          scheme: "bearer",
          bearerFormat: "JWT",
          description: "Enter JWT token obtained from login endpoint",
        },
      },
      schemas: {
        User: {
          type: "object",
          properties: {
            _id: { type: "string", example: "507f1f77bcf86cd799439011" },
            name: { type: "string", example: "John Doe" },
            email: { type: "string", example: "john@example.com" },
            createdAt: { type: "string", format: "date-time" },
            updatedAt: { type: "string", format: "date-time" },
          },
        },
        Project: {
          type: "object",
          properties: {
            _id: { type: "string", example: "507f1f77bcf86cd799439011" },
            name: { type: "string", example: "E-commerce Platform" },
            description: {
              type: "string",
              example: "Build a modern e-commerce solution",
            },
            owner: {
              type: "object",
              properties: {
                _id: { type: "string" },
                name: { type: "string" },
                email: { type: "string" },
              },
            },
            collaborators: {
              type: "array",
              items: { $ref: "#/components/schemas/User" },
            },
            createdAt: { type: "string", format: "date-time" },
            updatedAt: { type: "string", format: "date-time" },
          },
        },
        Task: {
          type: "object",
          properties: {
            _id: { type: "string", example: "507f1f77bcf86cd799439011" },
            title: { type: "string", example: "Implement user authentication" },
            description: {
              type: "string",
              example: "Add JWT-based authentication system",
            },
            status: {
              type: "string",
              enum: ["pending", "in-progress", "completed"],
              example: "pending",
            },
            priority: {
              type: "string",
              enum: ["low", "medium", "high"],
              example: "high",
            },
            dueDate: { type: "string", format: "date-time" },
            project: { type: "string", example: "507f1f77bcf86cd799439011" },
            assignedTo: { $ref: "#/components/schemas/User" },
            createdBy: { $ref: "#/components/schemas/User" },
            createdAt: { type: "string", format: "date-time" },
            updatedAt: { type: "string", format: "date-time" },
          },
        },
        Error: {
          type: "object",
          properties: {
            message: { type: "string", example: "Error message" },
          },
        },
      },
    },
    paths: {
      "/api/auth/register": {
        post: {
          tags: ["Auth"],
          summary: "Register a new user",
          description:
            "Create a new user account with name, email, and password",
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  required: ["name", "email", "password"],
                  properties: {
                    name: { type: "string", example: "John Doe" },
                    email: {
                      type: "string",
                      format: "email",
                      example: "john@example.com",
                    },
                    password: {
                      type: "string",
                      format: "password",
                      minLength: 6,
                      example: "password123",
                    },
                  },
                },
              },
            },
          },
          responses: {
            200: {
              description: "User successfully registered",
              content: {
                "application/json": {
                  schema: {
                    type: "object",
                    properties: {
                      message: { type: "string", example: "User created" },
                      user: { $ref: "#/components/schemas/User" },
                    },
                  },
                },
              },
            },
            400: {
              description: "Validation error or user already exists",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/Error" },
                },
              },
            },
          },
        },
      },
      "/api/auth/login": {
        post: {
          tags: ["Auth"],
          summary: "Login user",
          description: "Authenticate user and receive JWT token",
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  required: ["email", "password"],
                  properties: {
                    email: {
                      type: "string",
                      format: "email",
                      example: "john@example.com",
                    },
                    password: {
                      type: "string",
                      format: "password",
                      example: "password123",
                    },
                  },
                },
              },
            },
          },
          responses: {
            200: {
              description: "Login successful",
              content: {
                "application/json": {
                  schema: {
                    type: "object",
                    properties: {
                      token: {
                        type: "string",
                        example: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
                      },
                      user: { $ref: "#/components/schemas/User" },
                    },
                  },
                },
              },
            },
            400: {
              description: "Invalid credentials",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/Error" },
                },
              },
            },
          },
        },
      },
      "/api/auth/profile": {
        get: {
          tags: ["Auth"],
          summary: "Get user profile",
          description: "Retrieve the authenticated user's profile information",
          security: [{ bearerAuth: [] }],
          responses: {
            200: {
              description: "User profile retrieved successfully",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/User" },
                },
              },
            },
            401: {
              description: "Unauthorized - Invalid or missing token",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/Error" },
                },
              },
            },
          },
        },
      },
      "/api/users/stats": {
        get: {
          tags: ["Users"],
          summary: "Get user statistics",
          description:
            "Retrieve statistics for the authenticated user including task counts by status and priority",
          security: [{ bearerAuth: [] }],
          responses: {
            200: {
              description: "User statistics retrieved successfully",
              content: {
                "application/json": {
                  schema: {
                    type: "object",
                    properties: {
                      totalTasks: { type: "number", example: 15 },
                      tasksByStatus: {
                        type: "object",
                        properties: {
                          pending: { type: "number", example: 5 },
                          "in-progress": { type: "number", example: 7 },
                          completed: { type: "number", example: 3 },
                        },
                      },
                      tasksByPriority: {
                        type: "object",
                        properties: {
                          low: { type: "number", example: 3 },
                          medium: { type: "number", example: 8 },
                          high: { type: "number", example: 4 },
                        },
                      },
                    },
                  },
                },
              },
            },
            401: {
              description: "Unauthorized",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/Error" },
                },
              },
            },
          },
        },
      },
      "/api/projects": {
        post: {
          tags: ["Projects"],
          summary: "Create a new project",
          description:
            "Create a new project with the authenticated user as owner",
          security: [{ bearerAuth: [] }],
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  required: ["name"],
                  properties: {
                    name: { type: "string", example: "E-commerce Platform" },
                    description: {
                      type: "string",
                      example: "Build a modern e-commerce solution",
                    },
                  },
                },
              },
            },
          },
          responses: {
            200: {
              description: "Project created successfully",
              content: {
                "application/json": {
                  schema: {
                    type: "object",
                    properties: {
                      message: { type: "string", example: "Project created" },
                      data: { $ref: "#/components/schemas/Project" },
                    },
                  },
                },
              },
            },
            400: {
              description: "Validation error",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/Error" },
                },
              },
            },
            401: {
              description: "Unauthorized",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/Error" },
                },
              },
            },
          },
        },
        get: {
          tags: ["Projects"],
          summary: "Get all user projects",
          description:
            "Retrieve all projects where the user is owner or collaborator",
          security: [{ bearerAuth: [] }],
          responses: {
            200: {
              description: "Projects retrieved successfully",
              content: {
                "application/json": {
                  schema: {
                    type: "object",
                    properties: {
                      data: {
                        type: "array",
                        items: { $ref: "#/components/schemas/Project" },
                      },
                    },
                  },
                },
              },
            },
            401: {
              description: "Unauthorized",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/Error" },
                },
              },
            },
          },
        },
      },
      "/api/projects/{id}": {
        get: {
          tags: ["Projects"],
          summary: "Get project by ID",
          description: "Retrieve a specific project by its ID",
          security: [{ bearerAuth: [] }],
          parameters: [
            {
              name: "id",
              in: "path",
              required: true,
              schema: { type: "string" },
              description: "Project ID",
              example: "507f1f77bcf86cd799439011",
            },
          ],
          responses: {
            200: {
              description: "Project retrieved successfully",
              content: {
                "application/json": {
                  schema: {
                    type: "object",
                    properties: {
                      data: { $ref: "#/components/schemas/Project" },
                    },
                  },
                },
              },
            },
            404: {
              description: "Project not found",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/Error" },
                },
              },
            },
            401: {
              description: "Unauthorized",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/Error" },
                },
              },
            },
          },
        },
        put: {
          tags: ["Projects"],
          summary: "Update project",
          description: "Update project details (only owner can update)",
          security: [{ bearerAuth: [] }],
          parameters: [
            {
              name: "id",
              in: "path",
              required: true,
              schema: { type: "string" },
              description: "Project ID",
              example: "507f1f77bcf86cd799439011",
            },
          ],
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    name: { type: "string", example: "Updated Project Name" },
                    description: {
                      type: "string",
                      example: "Updated description",
                    },
                  },
                },
              },
            },
          },
          responses: {
            200: {
              description: "Project updated successfully",
              content: {
                "application/json": {
                  schema: {
                    type: "object",
                    properties: {
                      message: { type: "string", example: "Project updated" },
                      data: { $ref: "#/components/schemas/Project" },
                    },
                  },
                },
              },
            },
            404: {
              description: "Project not found",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/Error" },
                },
              },
            },
            403: {
              description: "Forbidden - Only owner can update",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/Error" },
                },
              },
            },
            401: {
              description: "Unauthorized",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/Error" },
                },
              },
            },
          },
        },
        delete: {
          tags: ["Projects"],
          summary: "Delete project",
          description: "Delete a project (only owner can delete)",
          security: [{ bearerAuth: [] }],
          parameters: [
            {
              name: "id",
              in: "path",
              required: true,
              schema: { type: "string" },
              description: "Project ID",
              example: "507f1f77bcf86cd799439011",
            },
          ],
          responses: {
            200: {
              description: "Project deleted successfully",
              content: {
                "application/json": {
                  schema: {
                    type: "object",
                    properties: {
                      message: { type: "string", example: "Project deleted" },
                    },
                  },
                },
              },
            },
            404: {
              description: "Project not found",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/Error" },
                },
              },
            },
            403: {
              description: "Forbidden - Only owner can delete",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/Error" },
                },
              },
            },
            401: {
              description: "Unauthorized",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/Error" },
                },
              },
            },
          },
        },
      },
      "/api/projects/{id}/collaborators": {
        post: {
          tags: ["Projects"],
          summary: "Add collaborator to project",
          description:
            "Add a user as collaborator to the project (only owner can add)",
          security: [{ bearerAuth: [] }],
          parameters: [
            {
              name: "id",
              in: "path",
              required: true,
              schema: { type: "string" },
              description: "Project ID",
              example: "507f1f77bcf86cd799439011",
            },
          ],
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  required: ["email"],
                  properties: {
                    email: {
                      type: "string",
                      format: "email",
                      example: "collaborator@example.com",
                    },
                  },
                },
              },
            },
          },
          responses: {
            200: {
              description: "Collaborator added successfully",
              content: {
                "application/json": {
                  schema: {
                    type: "object",
                    properties: {
                      message: {
                        type: "string",
                        example: "Collaborator added",
                      },
                      data: { $ref: "#/components/schemas/Project" },
                    },
                  },
                },
              },
            },
            400: {
              description: "User not found or already a collaborator",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/Error" },
                },
              },
            },
            404: {
              description: "Project not found",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/Error" },
                },
              },
            },
            403: {
              description: "Forbidden - Only owner can add collaborators",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/Error" },
                },
              },
            },
            401: {
              description: "Unauthorized",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/Error" },
                },
              },
            },
          },
        },
      },
      "/api/projects/{id}/collaborators/{userId}": {
        delete: {
          tags: ["Projects"],
          summary: "Remove collaborator from project",
          description:
            "Remove a collaborator from the project (only owner can remove)",
          security: [{ bearerAuth: [] }],
          parameters: [
            {
              name: "id",
              in: "path",
              required: true,
              schema: { type: "string" },
              description: "Project ID",
              example: "507f1f77bcf86cd799439011",
            },
            {
              name: "userId",
              in: "path",
              required: true,
              schema: { type: "string" },
              description: "User ID to remove",
              example: "507f1f77bcf86cd799439012",
            },
          ],
          responses: {
            200: {
              description: "Collaborator removed successfully",
              content: {
                "application/json": {
                  schema: {
                    type: "object",
                    properties: {
                      message: {
                        type: "string",
                        example: "Collaborator removed",
                      },
                      data: { $ref: "#/components/schemas/Project" },
                    },
                  },
                },
              },
            },
            404: {
              description: "Project not found",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/Error" },
                },
              },
            },
            403: {
              description: "Forbidden - Only owner can remove collaborators",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/Error" },
                },
              },
            },
            401: {
              description: "Unauthorized",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/Error" },
                },
              },
            },
          },
        },
      },
      "/api/projects/{id}/stats": {
        get: {
          tags: ["Projects"],
          summary: "Get project statistics",
          description:
            "Retrieve statistics for a specific project including task counts",
          security: [{ bearerAuth: [] }],
          parameters: [
            {
              name: "id",
              in: "path",
              required: true,
              schema: { type: "string" },
              description: "Project ID",
              example: "507f1f77bcf86cd799439011",
            },
          ],
          responses: {
            200: {
              description: "Project statistics retrieved successfully",
              content: {
                "application/json": {
                  schema: {
                    type: "object",
                    properties: {
                      totalTasks: { type: "number", example: 25 },
                      tasksByStatus: {
                        type: "object",
                        properties: {
                          pending: { type: "number", example: 8 },
                          "in-progress": { type: "number", example: 12 },
                          completed: { type: "number", example: 5 },
                        },
                      },
                      tasksByPriority: {
                        type: "object",
                        properties: {
                          low: { type: "number", example: 5 },
                          medium: { type: "number", example: 13 },
                          high: { type: "number", example: 7 },
                        },
                      },
                    },
                  },
                },
              },
            },
            404: {
              description: "Project not found",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/Error" },
                },
              },
            },
            401: {
              description: "Unauthorized",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/Error" },
                },
              },
            },
          },
        },
      },
      "/api/tasks": {
        post: {
          tags: ["Tasks"],
          summary: "Create a new task",
          description: "Create a new task within a project",
          security: [{ bearerAuth: [] }],
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  required: ["title", "project"],
                  properties: {
                    title: {
                      type: "string",
                      example: "Implement user authentication",
                    },
                    description: {
                      type: "string",
                      example: "Add JWT-based authentication system",
                    },
                    status: {
                      type: "string",
                      enum: ["pending", "in-progress", "completed"],
                      example: "pending",
                    },
                    priority: {
                      type: "string",
                      enum: ["low", "medium", "high"],
                      example: "high",
                    },
                    dueDate: {
                      type: "string",
                      format: "date-time",
                      example: "2025-12-31T23:59:59.000Z",
                    },
                    project: {
                      type: "string",
                      example: "507f1f77bcf86cd799439011",
                    },
                    assignedEmail: {
                      type: "string",
                      format: "email",
                      example: "assignee@example.com",
                    },
                  },
                },
              },
            },
          },
          responses: {
            200: {
              description: "Task created successfully",
              content: {
                "application/json": {
                  schema: {
                    type: "object",
                    properties: {
                      message: { type: "string", example: "Task created" },
                      data: { $ref: "#/components/schemas/Task" },
                    },
                  },
                },
              },
            },
            400: {
              description: "Validation error",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/Error" },
                },
              },
            },
            401: {
              description: "Unauthorized",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/Error" },
                },
              },
            },
          },
        },
      },
      "/api/tasks/project/{projectId}": {
        get: {
          tags: ["Tasks"],
          summary: "Get all tasks for a project",
          description:
            "Retrieve all tasks for a specific project with optional filtering, sorting, and pagination",
          security: [{ bearerAuth: [] }],
          parameters: [
            {
              name: "projectId",
              in: "path",
              required: true,
              schema: { type: "string" },
              description: "Project ID",
              example: "507f1f77bcf86cd799439011",
            },
            {
              name: "status",
              in: "query",
              schema: {
                type: "string",
                enum: ["pending", "in-progress", "completed"],
              },
              description: "Filter by task status",
            },
            {
              name: "priority",
              in: "query",
              schema: { type: "string", enum: ["low", "medium", "high"] },
              description: "Filter by task priority",
            },
            {
              name: "assignedTo",
              in: "query",
              schema: { type: "string" },
              description: "Filter by assigned user ID",
            },
            {
              name: "search",
              in: "query",
              schema: { type: "string" },
              description: "Search in title and description",
            },
            {
              name: "sort",
              in: "query",
              schema: {
                type: "string",
                enum: [
                  "dueDate",
                  "-dueDate",
                  "priority",
                  "-priority",
                  "createdAt",
                  "-createdAt",
                ],
              },
              description: "Sort field (prefix with - for descending)",
              example: "-dueDate",
            },
            {
              name: "page",
              in: "query",
              schema: { type: "number", default: 1 },
              description: "Page number for pagination",
            },
            {
              name: "limit",
              in: "query",
              schema: { type: "number", default: 10 },
              description: "Number of items per page",
            },
          ],
          responses: {
            200: {
              description: "Tasks retrieved successfully",
              content: {
                "application/json": {
                  schema: {
                    type: "object",
                    properties: {
                      data: {
                        type: "array",
                        items: { $ref: "#/components/schemas/Task" },
                      },
                      pagination: {
                        type: "object",
                        properties: {
                          total: { type: "number", example: 50 },
                          page: { type: "number", example: 1 },
                          limit: { type: "number", example: 10 },
                          pages: { type: "number", example: 5 },
                        },
                      },
                    },
                  },
                },
              },
            },
            404: {
              description: "Project not found",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/Error" },
                },
              },
            },
            401: {
              description: "Unauthorized",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/Error" },
                },
              },
            },
          },
        },
      },
      "/api/tasks/{taskId}": {
        get: {
          tags: ["Tasks"],
          summary: "Get task by ID",
          description: "Retrieve a specific task by its ID",
          security: [{ bearerAuth: [] }],
          parameters: [
            {
              name: "taskId",
              in: "path",
              required: true,
              schema: { type: "string" },
              description: "Task ID",
              example: "507f1f77bcf86cd799439011",
            },
          ],
          responses: {
            200: {
              description: "Task retrieved successfully",
              content: {
                "application/json": {
                  schema: {
                    type: "object",
                    properties: {
                      data: { $ref: "#/components/schemas/Task" },
                    },
                  },
                },
              },
            },
            404: {
              description: "Task not found",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/Error" },
                },
              },
            },
            401: {
              description: "Unauthorized",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/Error" },
                },
              },
            },
          },
        },
        put: {
          tags: ["Tasks"],
          summary: "Update task",
          description:
            "Update task details (sends notification to assigned user if status changes)",
          security: [{ bearerAuth: [] }],
          parameters: [
            {
              name: "taskId",
              in: "path",
              required: true,
              schema: { type: "string" },
              description: "Task ID",
              example: "507f1f77bcf86cd799439011",
            },
          ],
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    title: { type: "string", example: "Updated task title" },
                    description: {
                      type: "string",
                      example: "Updated description",
                    },
                    status: {
                      type: "string",
                      enum: ["pending", "in-progress", "completed"],
                      example: "in-progress",
                    },
                    priority: {
                      type: "string",
                      enum: ["low", "medium", "high"],
                      example: "high",
                    },
                    dueDate: { type: "string", format: "date-time" },
                  },
                },
              },
            },
          },
          responses: {
            200: {
              description: "Task updated successfully",
              content: {
                "application/json": {
                  schema: {
                    type: "object",
                    properties: {
                      message: { type: "string", example: "Task updated" },
                      data: { $ref: "#/components/schemas/Task" },
                    },
                  },
                },
              },
            },
            404: {
              description: "Task not found",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/Error" },
                },
              },
            },
            401: {
              description: "Unauthorized",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/Error" },
                },
              },
            },
          },
        },
        delete: {
          tags: ["Tasks"],
          summary: "Delete task",
          description: "Delete a task",
          security: [{ bearerAuth: [] }],
          parameters: [
            {
              name: "taskId",
              in: "path",
              required: true,
              schema: { type: "string" },
              description: "Task ID",
              example: "507f1f77bcf86cd799439011",
            },
          ],
          responses: {
            200: {
              description: "Task deleted successfully",
              content: {
                "application/json": {
                  schema: {
                    type: "object",
                    properties: {
                      message: { type: "string", example: "Task deleted" },
                    },
                  },
                },
              },
            },
            404: {
              description: "Task not found",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/Error" },
                },
              },
            },
            401: {
              description: "Unauthorized",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/Error" },
                },
              },
            },
          },
        },
      },
      "/api/tasks/{taskId}/assign": {
        patch: {
          tags: ["Tasks"],
          summary: "Assign task to user",
          description:
            "Assign a task to a specific user (sends notification to the assigned user)",
          security: [{ bearerAuth: [] }],
          parameters: [
            {
              name: "taskId",
              in: "path",
              required: true,
              schema: { type: "string" },
              description: "Task ID",
              example: "507f1f77bcf86cd799439011",
            },
          ],
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  required: ["assignedTo"],
                  properties: {
                    assignedTo: {
                      type: "string",
                      description: "User ID to assign the task to",
                      example: "507f1f77bcf86cd799439012",
                    },
                  },
                },
              },
            },
          },
          responses: {
            200: {
              description: "Task assigned successfully",
              content: {
                "application/json": {
                  schema: {
                    type: "object",
                    properties: {
                      message: { type: "string", example: "Task assigned" },
                      data: { $ref: "#/components/schemas/Task" },
                    },
                  },
                },
              },
            },
            404: {
              description: "Task not found",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/Error" },
                },
              },
            },
            401: {
              description: "Unauthorized",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/Error" },
                },
              },
            },
          },
        },
      },
    },
  },
  apis: ["./src/modules/**/*.ts"],
};

export const swaggerSpec = swaggerJSDoc(options);
