import { sequelize } from "../config/database";
import { Project } from "./Project";
import { ProjectMember } from "./ProjectMember";
import { Task } from "./Task";
import { User, publicUser } from "./User";

/**
 * Relaciones entre tablas. Las claves foráneas llevan ON DELETE:
 *  - al borrar un proyecto se borran sus miembros y tareas (CASCADE)
 *  - al borrar un usuario, sus tareas quedan "sin asignar" (SET NULL)
 */
Project.belongsTo(User, { as: "owner", foreignKey: { name: "ownerId", field: "owner_id" }, onDelete: "CASCADE" });
Project.belongsToMany(User, { as: "members", through: ProjectMember, foreignKey: "projectId", otherKey: "userId" });
User.belongsToMany(Project, { as: "projects", through: ProjectMember, foreignKey: "userId", otherKey: "projectId" });
ProjectMember.belongsTo(User, { as: "user", foreignKey: "userId", onDelete: "CASCADE" });
ProjectMember.belongsTo(Project, { foreignKey: "projectId", onDelete: "CASCADE" });
User.hasMany(ProjectMember, { as: "memberships", foreignKey: "userId", onDelete: "CASCADE" });
Project.hasMany(ProjectMember, { as: "memberships", foreignKey: "projectId", onDelete: "CASCADE" });

Task.belongsTo(Project, { foreignKey: { name: "projectId", field: "project_id" }, onDelete: "CASCADE" });
Project.hasMany(Task, { as: "tasks", foreignKey: "projectId", onDelete: "CASCADE" });
Task.belongsTo(User, { as: "assignee", foreignKey: { name: "assigneeId", field: "assignee_id", allowNull: true }, onDelete: "SET NULL" });
Task.belongsTo(User, { as: "creator", foreignKey: { name: "createdBy", field: "created_by" }, onDelete: "CASCADE" });

export { sequelize, User, Project, ProjectMember, Task, publicUser };
export { TASK_PRIORITIES, TASK_STATUSES } from "./Task";

/** Crea las tablas si no existen. Ver TECHNICAL_DECISIONS.md (por qué sync y no migraciones). */
export async function syncDatabase(options: { force?: boolean } = {}): Promise<void> {
  await sequelize.sync(options);
}
