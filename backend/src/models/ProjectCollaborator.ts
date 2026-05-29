import {
  Entity,
  PrimaryColumn,
  Column,
  ManyToOne,
  JoinColumn,
  CreateDateColumn,
} from "typeorm";
import { Project } from "./Project";
import { User } from "./User";
import { COLLABORATOR_ROLE, CollaboratorRole } from "../config/constants";

@Entity("project_collaborators")
export class ProjectCollaborator {
  @PrimaryColumn({ type: "varchar", length: 36 })
  projectId!: string;

  @PrimaryColumn({ type: "varchar", length: 36 })
  userId!: string;

  @Column({
    type: "enum",
    enum: Object.values(COLLABORATOR_ROLE),
    default: COLLABORATOR_ROLE.COLLABORATOR,
  })
  role!: CollaboratorRole;

  @ManyToOne(() => Project, (project) => project.collaborators, {
    onDelete: "CASCADE",
  })
  @JoinColumn({ name: "projectId" })
  project!: Project;

  @ManyToOne(() => User, { onDelete: "CASCADE" })
  @JoinColumn({ name: "userId" })
  user!: User;

  @CreateDateColumn({ type: "timestamp" })
  joinedAt!: Date;
}
