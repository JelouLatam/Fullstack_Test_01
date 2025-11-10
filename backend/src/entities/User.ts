import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, OneToMany, ManyToMany } from 'typeorm';
import { Project } from './Project';
import { Task } from './Task';

@Entity()
export class User {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ unique: true })
  email!: string;

  @Column()
  password!: string;

  @Column()
  name!: string;

  @CreateDateColumn()
  createdAt!: Date;

  // Relación: Un usuario puede crear muchos proyectos
  @OneToMany(() => Project, project => project.owner)
  ownedProjects!: Project[];

  // Relación: Un usuario puede ser colaborador en muchos proyectos
  @ManyToMany(() => Project, project => project.collaborators)
  collaboratedProjects!: Project[];

  // Relación: Un usuario puede tener muchas tareas asignadas
  @OneToMany(() => Task, task => task.assignee)
  assignedTasks!: Task[];
}
