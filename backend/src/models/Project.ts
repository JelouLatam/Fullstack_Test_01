import { DataTypes, Model } from "sequelize";
import { sequelize } from "../config/database";

export class Project extends Model {
  declare id: number;
  declare name: string;
  declare description: string | null;
  declare ownerId: number;
  declare createdAt: Date;
  declare updatedAt: Date;
}

Project.init(
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    name: { type: DataTypes.STRING(120), allowNull: false },
    description: { type: DataTypes.TEXT, allowNull: true },
    ownerId: { type: DataTypes.INTEGER, allowNull: false, field: "owner_id" },
  },
  { sequelize, tableName: "projects", underscored: true },
);
