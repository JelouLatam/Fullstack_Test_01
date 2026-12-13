import { DataTypes, Model } from "sequelize";
import { sequelize } from "../config/database";

export const TASK_STATUSES = ["pendiente", "en_progreso", "completada"] as const;
export const TASK_PRIORITIES = ["baja", "media", "alta"] as const;
export type TaskStatus = (typeof TASK_STATUSES)[number];
export type TaskPriority = (typeof TASK_PRIORITIES)[number];

export class Task extends Model {
  declare id: number;
  declare projectId: number;
  declare title: string;
  declare description: string | null;
  declare status: TaskStatus;
  declare priority: TaskPriority;
  declare assigneeId: number | null;
  declare createdBy: number;
  declare dueDate: string | null;
  declare createdAt: Date;
  declare updatedAt: Date;
}

Task.init(
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    projectId: { type: DataTypes.INTEGER, allowNull: false, field: "project_id" },
    title: { type: DataTypes.STRING(200), allowNull: false },
    description: { type: DataTypes.TEXT, allowNull: true },
    status: { type: DataTypes.ENUM(...TASK_STATUSES), allowNull: false, defaultValue: "pendiente" },
    priority: { type: DataTypes.ENUM(...TASK_PRIORITIES), allowNull: false, defaultValue: "media" },
    assigneeId: { type: DataTypes.INTEGER, allowNull: true, field: "assignee_id" },
    createdBy: { type: DataTypes.INTEGER, allowNull: false, field: "created_by" },
    dueDate: { type: DataTypes.DATEONLY, allowNull: true, field: "due_date" },
  },
  { sequelize, tableName: "tasks", underscored: true },
);
