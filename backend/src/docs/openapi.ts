/**
 * Especificación OpenAPI 3 de la API (se muestra con Swagger UI en /api/docs).
 * La escribimos a mano como objeto TypeScript: así queda tipada, se revisa en el PR
 * como cualquier código y no depende de comentarios dispersos por los archivos.
 */
const id = { type: "integer", example: 1 };
const errorResponse = (description: string) => ({
  description,
  content: { "application/json": { schema: { $ref: "#/components/schemas/Error" } } },
});
const json = (ref: string) => ({ "application/json": { schema: { $ref: `#/components/schemas/${ref}` } } });
const projectIdParam = { name: "projectId", in: "path", required: true, schema: id };
const secured = [{ bearerAuth: [] }];
const e401 = { description: "No autenticado o token inválido", content: json("Error") };
const e404 = errorResponse("No existe o no eres miembro del proyecto");

export const openapi = {
  openapi: "3.0.3",
  info: {
    title: "Project Management API",
    version: "1.0.0",
    description:
      "API de gestión colaborativa de proyectos y tareas. Para probar los endpoints protegidos: " +
      "haz POST /auth/login, copia el `token` y pulsa **Authorize** (arriba a la derecha).",
  },
  servers: [{ url: "/api" }],
  tags: [
    { name: "Auth" },
    { name: "Proyectos" },
    { name: "Colaboradores" },
    { name: "Tareas" },
    { name: "Estadísticas" },
    { name: "Sistema" },
  ],
  components: {
    securitySchemes: { bearerAuth: { type: "http", scheme: "bearer", bearerFormat: "JWT" } },
    schemas: {
      Error: {
        type: "object",
        properties: {
          message: { type: "string", example: "Datos inválidos" },
          errors: {
            type: "array",
            items: { type: "object", properties: { field: { type: "string" }, message: { type: "string" } } },
          },
        },
      },
      User: {
        type: "object",
        properties: { id, name: { type: "string", example: "Ana Pérez" }, email: { type: "string", example: "ana@correo.com" } },
      },
      AuthResponse: {
        type: "object",
        properties: { user: { $ref: "#/components/schemas/User" }, token: { type: "string" } },
      },
      RegisterBody: {
        type: "object",
        required: ["name", "email", "password"],
        properties: {
          name: { type: "string", minLength: 2, maxLength: 100 },
          email: { type: "string", format: "email" },
          password: { type: "string", minLength: 8, maxLength: 72, description: "Debe incluir letras y números" },
        },
      },
      LoginBody: {
        type: "object",
        required: ["email", "password"],
        properties: { email: { type: "string", format: "email" }, password: { type: "string" } },
      },
      Project: {
        type: "object",
        properties: {
          id,
          name: { type: "string" },
          description: { type: "string", nullable: true },
          ownerId: id,
          isOwner: { type: "boolean" },
          taskCount: { type: "integer" },
          createdAt: { type: "string", format: "date-time" },
          members: { type: "array", items: { $ref: "#/components/schemas/User" } },
        },
      },
      ProjectBody: {
        type: "object",
        required: ["name"],
        properties: { name: { type: "string", minLength: 2, maxLength: 120 }, description: { type: "string", nullable: true } },
      },
      MemberBody: { type: "object", required: ["email"], properties: { email: { type: "string", format: "email" } } },
      Task: {
        type: "object",
        properties: {
          id,
          projectId: id,
          title: { type: "string" },
          description: { type: "string", nullable: true },
          status: { type: "string", enum: ["pendiente", "en_progreso", "completada"] },
          priority: { type: "string", enum: ["baja", "media", "alta"] },
          dueDate: { type: "string", format: "date", nullable: true },
          assignee: { allOf: [{ $ref: "#/components/schemas/User" }], nullable: true },
          createdBy: { $ref: "#/components/schemas/User" },
          createdAt: { type: "string", format: "date-time" },
          updatedAt: { type: "string", format: "date-time" },
        },
      },
      TaskBody: {
        type: "object",
        required: ["title"],
        properties: {
          title: { type: "string", minLength: 2, maxLength: 200 },
          description: { type: "string", nullable: true },
          status: { type: "string", enum: ["pendiente", "en_progreso", "completada"], default: "pendiente" },
          priority: { type: "string", enum: ["baja", "media", "alta"], default: "media" },
          assigneeId: { type: "integer", nullable: true, description: "Debe ser miembro del proyecto" },
          dueDate: { type: "string", format: "date", nullable: true, example: "2026-12-31" },
        },
      },
      TaskPage: {
        type: "object",
        properties: {
          data: { type: "array", items: { $ref: "#/components/schemas/Task" } },
          pagination: {
            type: "object",
            properties: { page: { type: "integer" }, limit: { type: "integer" }, total: { type: "integer" }, totalPages: { type: "integer" } },
          },
        },
      },
      Stats: {
        type: "object",
        properties: {
          total: { type: "integer" },
          byStatus: { type: "object", additionalProperties: { type: "integer" } },
          byPriority: { type: "object", additionalProperties: { type: "integer" } },
          overdue: { type: "integer", description: "Con fecha pasada y sin completar" },
          unassigned: { type: "integer" },
          completionRate: { type: "integer", description: "Porcentaje de tareas completadas" },
        },
      },
      Dashboard: {
        type: "object",
        properties: {
          projects: { type: "object", properties: { total: { type: "integer" }, owned: { type: "integer" } } },
          tasks: { $ref: "#/components/schemas/Stats" },
          assignedToMe: { $ref: "#/components/schemas/Stats" },
        },
      },
    },
  },
  paths: {
    "/health": {
      get: { tags: ["Sistema"], summary: "Estado del servidor y la base de datos", responses: { 200: { description: "OK" }, 503: { description: "Base de datos no disponible" } } },
    },
    "/auth/register": {
      post: {
        tags: ["Auth"],
        summary: "Crear cuenta",
        requestBody: { required: true, content: json("RegisterBody") },
        responses: { 201: { description: "Cuenta creada", content: json("AuthResponse") }, 400: errorResponse("Datos inválidos"), 409: errorResponse("Email ya registrado"), 429: errorResponse("Demasiados intentos") },
      },
    },
    "/auth/login": {
      post: {
        tags: ["Auth"],
        summary: "Iniciar sesión",
        requestBody: { required: true, content: json("LoginBody") },
        responses: { 200: { description: "Sesión iniciada", content: json("AuthResponse") }, 400: errorResponse("Datos inválidos"), 401: errorResponse("Credenciales inválidas"), 429: errorResponse("Demasiados intentos") },
      },
    },
    "/auth/me": {
      get: {
        tags: ["Auth"],
        summary: "Usuario actual",
        security: secured,
        responses: { 200: { description: "Usuario", content: { "application/json": { schema: { type: "object", properties: { user: { $ref: "#/components/schemas/User" } } } } } }, 401: e401 },
      },
    },
    "/projects": {
      get: {
        tags: ["Proyectos"],
        summary: "Mis proyectos (donde soy dueño o miembro), con búsqueda y paginación",
        security: secured,
        parameters: [
          { name: "search", in: "query", schema: { type: "string" }, description: "Busca por nombre" },
          { name: "page", in: "query", schema: { type: "integer", minimum: 1, default: 1 } },
          { name: "limit", in: "query", schema: { type: "integer", minimum: 1, maximum: 50, default: 9 } },
        ],
        responses: {
          200: {
            description: "Página de proyectos",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    data: { type: "array", items: { $ref: "#/components/schemas/Project" } },
                    pagination: { type: "object", properties: { page: { type: "integer" }, limit: { type: "integer" }, total: { type: "integer" }, totalPages: { type: "integer" } } },
                  },
                },
              },
            },
          },
          400: errorResponse("Parámetros inválidos"),
          401: e401,
        },
      },
      post: {
        tags: ["Proyectos"],
        summary: "Crear proyecto (quedo como dueño)",
        security: secured,
        requestBody: { required: true, content: json("ProjectBody") },
        responses: { 201: { description: "Creado", content: json("Project") }, 400: errorResponse("Datos inválidos"), 401: e401 },
      },
    },
    "/projects/dashboard": {
      get: { tags: ["Estadísticas"], summary: "Resumen global del usuario", security: secured, responses: { 200: { description: "Resumen", content: json("Dashboard") }, 401: e401 } },
    },
    "/projects/{projectId}": {
      parameters: [projectIdParam],
      get: { tags: ["Proyectos"], summary: "Detalle de un proyecto", security: secured, responses: { 200: { description: "Proyecto", content: json("Project") }, 401: e401, 404: e404 } },
      patch: {
        tags: ["Proyectos"],
        summary: "Editar proyecto (solo dueño)",
        security: secured,
        requestBody: { required: true, content: json("ProjectBody") },
        responses: { 200: { description: "Actualizado", content: json("Project") }, 400: errorResponse("Datos inválidos"), 403: errorResponse("No eres el dueño"), 404: e404 },
      },
      delete: { tags: ["Proyectos"], summary: "Eliminar proyecto con sus tareas (solo dueño)", security: secured, responses: { 204: { description: "Eliminado" }, 403: errorResponse("No eres el dueño"), 404: e404 } },
    },
    "/projects/{projectId}/stats": {
      parameters: [projectIdParam],
      get: { tags: ["Estadísticas"], summary: "Estadísticas del proyecto", security: secured, responses: { 200: { description: "Estadísticas", content: json("Stats") }, 404: e404 } },
    },
    "/projects/{projectId}/members": {
      parameters: [projectIdParam],
      post: {
        tags: ["Colaboradores"],
        summary: "Agregar colaborador por email (solo dueño)",
        security: secured,
        requestBody: { required: true, content: json("MemberBody") },
        responses: { 201: { description: "Agregado", content: json("Project") }, 403: errorResponse("No eres el dueño"), 404: errorResponse("Proyecto o usuario no encontrado"), 409: errorResponse("Ya es miembro") },
      },
    },
    "/projects/{projectId}/members/{userId}": {
      parameters: [projectIdParam, { name: "userId", in: "path", required: true, schema: id }],
      delete: {
        tags: ["Colaboradores"],
        summary: "Quitar colaborador (el dueño a cualquiera; un miembro, solo a sí mismo)",
        security: secured,
        responses: { 204: { description: "Retirado" }, 400: errorResponse("El dueño no puede ser retirado"), 403: errorResponse("Sin permiso"), 404: e404 },
      },
    },
    "/projects/{projectId}/tasks": {
      parameters: [projectIdParam],
      get: {
        tags: ["Tareas"],
        summary: "Listar tareas con filtros, orden y paginación",
        security: secured,
        parameters: [
          { name: "status", in: "query", schema: { type: "string", enum: ["pendiente", "en_progreso", "completada"] } },
          { name: "priority", in: "query", schema: { type: "string", enum: ["baja", "media", "alta"] } },
          { name: "assigneeId", in: "query", schema: { type: "string" }, description: "Id de usuario o `none` para tareas sin asignar" },
          { name: "search", in: "query", schema: { type: "string" }, description: "Busca en título y descripción" },
          { name: "sortBy", in: "query", schema: { type: "string", enum: ["created_at", "due_date", "priority", "status", "title"], default: "created_at" } },
          { name: "order", in: "query", schema: { type: "string", enum: ["asc", "desc"], default: "desc" } },
          { name: "page", in: "query", schema: { type: "integer", minimum: 1, default: 1 } },
          { name: "limit", in: "query", schema: { type: "integer", minimum: 1, maximum: 50, default: 10 } },
        ],
        responses: { 200: { description: "Página de tareas", content: json("TaskPage") }, 400: errorResponse("Parámetros inválidos"), 404: e404 },
      },
      post: {
        tags: ["Tareas"],
        summary: "Crear tarea",
        security: secured,
        requestBody: { required: true, content: json("TaskBody") },
        responses: { 201: { description: "Creada", content: json("Task") }, 400: errorResponse("Datos inválidos"), 404: e404 },
      },
    },
    "/projects/{projectId}/tasks/{taskId}": {
      parameters: [projectIdParam, { name: "taskId", in: "path", required: true, schema: id }],
      get: { tags: ["Tareas"], summary: "Detalle de tarea", security: secured, responses: { 200: { description: "Tarea", content: json("Task") }, 404: e404 } },
      patch: {
        tags: ["Tareas"],
        summary: "Actualizar tarea (cualquier miembro; envía solo los campos a cambiar)",
        security: secured,
        requestBody: { required: true, content: json("TaskBody") },
        responses: { 200: { description: "Actualizada", content: json("Task") }, 400: errorResponse("Datos inválidos"), 404: e404 },
      },
      delete: {
        tags: ["Tareas"],
        summary: "Eliminar tarea (dueño del proyecto o creador de la tarea)",
        security: secured,
        responses: { 204: { description: "Eliminada" }, 403: errorResponse("Sin permiso"), 404: e404 },
      },
    },
  },
};
