import { DataTypes, Model } from "sequelize";
import { sequelize } from "../config/database";

export class User extends Model {
  declare id: number;
  declare name: string;
  declare email: string;
  declare passwordHash: string;
  declare createdAt: Date;
  declare updatedAt: Date;
}

User.init(
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    name: { type: DataTypes.STRING(100), allowNull: false },
    email: { type: DataTypes.STRING(150), allowNull: false, unique: true },
    passwordHash: { type: DataTypes.STRING(100), allowNull: false, field: "password_hash" },
  },
  { sequelize, tableName: "users", underscored: true },
);

/** Lo que se devuelve al cliente: NUNCA incluye el hash de la contraseña. */
export function publicUser(user: User) {
  return { id: user.id, name: user.name, email: user.email };
}
