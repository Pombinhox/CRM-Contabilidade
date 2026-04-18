import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  OneToMany,
  JoinColumn,
} from 'typeorm';
import { Tenant } from '../tenants/tenant.entity';
import { Task } from '../tasks/task.entity';

@Entity('companies')
export class Company {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ length: 200 })
  nome: string;

  @Column({ length: 18, nullable: true })
  cnpj: string;

  @Column({ nullable: true, length: 100 })
  responsavel: string;

  @Column({ nullable: true, length: 200 })
  email: string;

  @Column({ nullable: true, length: 20 })
  telefone: string;

  @Column({ default: true })
  ativo: boolean;

  @Column({ nullable: true, type: 'text' })
  observacoes: string;

  @ManyToOne(() => Tenant, (tenant) => tenant.companies)
  @JoinColumn({ name: 'tenant_id' })
  tenant: Tenant;

  @Column()
  tenant_id: string;

  @OneToMany(() => Task, (task) => task.company)
  tasks: Task[];

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;
}
