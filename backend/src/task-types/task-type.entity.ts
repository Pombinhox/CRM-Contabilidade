import {
  Entity, PrimaryGeneratedColumn, Column,
  CreateDateColumn, UpdateDateColumn, OneToMany,
} from 'typeorm';
import { Task } from '../tasks/task.entity';

export enum Frequencia {
  DIARIA = 'diaria',
  SEMANAL = 'semanal',
  QUINZENAL = 'quinzenal',
  MENSAL = 'mensal',
  BIMESTRAL = 'bimestral',
  TRIMESTRAL = 'trimestral',
  SEMESTRAL = 'semestral',
  ANUAL = 'anual',
}

@Entity('task_types')
export class TaskType {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ length: 200 })
  nome: string;

  @Column({ nullable: true, length: 100 })
  setor: string;

  @Column({ type: 'enum', enum: Frequencia, default: Frequencia.MENSAL })
  frequencia: Frequencia;

  @Column({ nullable: true, comment: 'Dia do mês de vencimento (1-31)' })
  dia_vencimento: number;

  @Column({ nullable: true, type: 'text' })
  descricao: string;

  @Column({ default: 5 })
  pontos_base: number;

  @Column({ default: true })
  ativo: boolean;

  @Column({ nullable: true })
  tenant_id: string;

  @OneToMany(() => Task, (task) => task.taskType)
  tasks: Task[];

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;
}
