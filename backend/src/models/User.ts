import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
} from "typeorm";

@Entity("users")
export class User {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  @Column({ type: "varchar", length: 255, unique: true })
  email!: string;

  @Column({ type: "varchar", length: 255 })
  password!: string;

  @Column({ type: "varchar", length: 255 })
  name!: string;

  @Column({ type: "boolean", default: true })
  twoFactorEnabled!: boolean;

  @Column({ type: "varchar", length: 6, nullable: true })
  verificationCode?: string;

  @Column({ type: "timestamp", nullable: true })
  verificationCodeExpiresAt?: Date;

  @Column({ type: "int", default: 0 })
  aiUsageCount!: number;

  @Column({
    type: "enum",
    enum: ["SUPERADMIN", "ADMIN", "USER"],
    default: "USER",
  })
  role!: "SUPERADMIN" | "ADMIN" | "USER";

  @CreateDateColumn({ type: "timestamp" })
  createdAt!: Date;

  @UpdateDateColumn({ type: "timestamp" })
  updatedAt!: Date;
}
