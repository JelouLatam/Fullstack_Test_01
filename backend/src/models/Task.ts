import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
  Index,
} from "typeorm";
import { Project } from "./Project";
import { User } from "./User";
import {
  TASK_STATUS,
  TASK_PRIORITY,
  TaskStatus,
  TaskPriority,
} from "../config/constants";

@Entity("tasks")
export class Task {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  @Column({ type: "varchar", length: 255 })
  title!: string;

  @Column({ type: "text", nullable: true })
  description?: string;

  @Column({
    type: "enum",
    enum: Object.values(TASK_STATUS),
    default: TASK_STATUS.PENDING,
  })
  @Index()
  status!: TaskStatus;

  @Column({
    type: "enum",
    enum: Object.values(TASK_PRIORITY),
    default: TASK_PRIORITY.MEDIUM,
  })
  @Index()
  priority!: TaskPriority;

  @Column({ type: "varchar", length: 36 })
  @Index()
  projectId!: string;

  @ManyToOne(() => Project, (project) => project.tasks, { onDelete: "CASCADE" })
  @JoinColumn({ name: "projectId" })
  project!: Project;

  @Column({ type: "varchar", length: 36, nullable: true })
  @Index()
  assignedToId?: string;

  @ManyToOne(() => User, { nullable: true, onDelete: "SET NULL" })
  @JoinColumn({ name: "assignedToId" })
  assignedTo?: User;

  @Column({ type: "varchar", length: 36 })
  createdById!: string;

  @ManyToOne(() => User, { onDelete: "CASCADE" })
  @JoinColumn({ name: "createdById" })
  creator!: User;

  @Column({ type: "date", nullable: true })
  dueDate?: Date;

  @CreateDateColumn({ type: "timestamp" })
  createdAt!: Date;

  @UpdateDateColumn({ type: "timestamp" })
  updatedAt!: Date;
}
