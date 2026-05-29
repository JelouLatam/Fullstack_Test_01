import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, ManyToMany, OneToMany, JoinTable } from 'typeorm';
import { User } from './User';
import { Task } from './Task';

@Entity()
export class Project {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column()
  name!: string;

  @Column('text', { nullable: true })
  description!: string;

  @CreateDateColumn()
  createdAt!: Date;

  // Relación: Proyecto pertenece a un usuario (owner)
  @ManyToOne(() => User, user => user.ownedProjects)
  owner!: User;

  @Column()
  ownerId!: string;

  // Relación: Proyecto puede tener muchos colaboradores
  @ManyToMany(() => User, user => user.collaboratedProjects)
  @JoinTable()
  collaborators!: User[];

  // Relación: Proyecto puede tener muchas tareas
  @OneToMany(() => Task, task => task.project)
  tasks!: Task[];
}
