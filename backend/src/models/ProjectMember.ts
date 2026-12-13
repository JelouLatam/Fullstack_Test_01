import { DataTypes, Model } from "sequelize";
import { sequelize } from "../config/database";

/** Tabla intermedia: qué usuarios participan en qué proyecto. */
export class ProjectMember extends Model {
  declare projectId: number;
  declare userId: number;
  declare createdAt: Date;
}

ProjectMember.init(
  {
    projectId: { type: DataTypes.INTEGER, primaryKey: true, field: "project_id" },
    userId: { type: DataTypes.INTEGER, primaryKey: true, field: "user_id" },
  },
  { sequelize, tableName: "project_members", underscored: true, updatedAt: false },
);
