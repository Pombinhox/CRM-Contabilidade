import {
  Entity, PrimaryGeneratedColumn, Column,
  CreateDateColumn, UpdateDateColumn,
  ManyToOne, OneToMany, JoinColumn,
} from 'typeorm';
import { Tenant } from '../tenants/tenant.entity';
import { User } from '../users/user.entity';
import { Company } from '../companies/company.entity';
import { TaskType } from '../task-types/task-type.entity';
import { Score } from '../scores/score.entity';

export enum TaskStatus {
  PENDENTE = 'pendente',
  EM_ANDAMENTO = 'em_andamento',
  ATENCAO = 'atencao',    // faltam <= 2 dias
  ATRASADO = 'atrasado',
  CONCLUIDO = 'concluido',
  CANCELADO = 'cancelado',
}

export enum TaskPriority {
  BAIXA = 'baixa',
  MEDIA = 'media',
  ALTA = 'alta',
  URGENTE = 'urgente',
}

@Entity('tasks')
export class Task {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ length: 300 })
  title: string;

  @Column({ nullable: true, type: 'text' })
  descricao: string;

  @Column({ type: 'enum', enum: TaskStatus, default: TaskStatus.PENDENTE })
  status: TaskStatus;

  @Column({ type: 'enum', enum: TaskPriority, default: TaskPriority.MEDIA })
  prioridade: TaskPriority;

  @Column({ nullable: true, length: 100 })
  setor: string;

  @Column({ type: 'date', nullable: true })
  data_inicio: Date;

  @Column({ type: 'date' })
  prazo: Date;

  @Column({ type: 'datetime', nullable: true })
  data_conclusao: Date;

  @Column({ default: false })
  recorrente: boolean;

  @Column({ nullable: true })
  recorrencia_origem_id: string;

  @ManyToOne(() => Company, (company) => company.tasks, { nullable: true })
  @JoinColumn({ name: 'company_id' })
  company: Company;

  @Column({ nullable: true })
  company_id: string;

  @ManyToOne(() => User, (user) => user.tasks, { nullable: true })
  @JoinColumn({ name: 'user_id' })
  user: User;

  @Column({ nullable: true })
  user_id: string;

  @ManyToOne(() => TaskType, (type) => type.tasks, { nullable: true })
  @JoinColumn({ name: 'task_type_id' })
  taskType: TaskType;

  @Column({ nullable: true })
  task_type_id: string;

  @ManyToOne(() => Tenant, (tenant) => tenant.tasks)
  @JoinColumn({ name: 'tenant_id' })
  tenant: Tenant;

  @Column()
  tenant_id: string;

  @OneToMany(() => Score, (score) => score.task)
  scores: Score[];

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;
}
