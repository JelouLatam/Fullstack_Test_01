import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne } from 'typeorm';
import { Project } from './Project';
import { User } from './User';

export enum TaskStatus {
  PENDING = 'pending',
  IN_PROGRESS = 'in-progress',
  COMPLETED = 'completed'
}

export enum TaskPriority {
  LOW = 'low',
  MEDIUM = 'medium',
  HIGH = 'high'
}

@Entity()
export class Task {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column()
  title!: string;

  @Column('text', { nullable: true })
  description!: string | null;

  @Column({
    type: 'enum',
    enum: TaskStatus,
    default: TaskStatus.PENDING
  })
  status!: TaskStatus;

  @Column({
    type: 'enum',
    enum: TaskPriority,
    default: TaskPriority.MEDIUM
  })
  priority!: TaskPriority;

  @CreateDateColumn()
  createdAt!: Date;

  @Column({ type: 'datetime', nullable: true })
  dueDate!: Date | null; // ← Asegurar que acepta null

  // Relación: Tarea pertenece a un proyecto
  @ManyToOne(() => Project, project => project.tasks)
  project!: Project;

  @Column()
  projectId!: string;

  // Relación: Tarea puede ser asignada a un usuario
  @ManyToOne(() => User, user => user.assignedTasks, { nullable: true })
  assignee!: User | null; // ← Asegurar que acepta null

  @Column({ nullable: true })
  assigneeId!: string | null; // ← Asegurar que acepta null
}
