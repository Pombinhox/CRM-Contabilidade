import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  OneToMany,
  JoinColumn,
  BeforeInsert,
  BeforeUpdate,
} from 'typeorm';
import * as bcrypt from 'bcryptjs';
import { Tenant } from '../tenants/tenant.entity';
import { Task } from '../tasks/task.entity';
import { Score } from '../scores/score.entity';

export enum UserRole {
  ADMIN = 'admin',
  COLABORADOR = 'colaborador',
  CLIENTE = 'cliente',
}

export enum Setor {
  FISCAL = 'fiscal',
  CONTABIL = 'contabil',
  PESSOAL = 'pessoal',
  SOCIETARIO = 'societario',
  FINANCEIRO = 'financeiro',
}

@Entity('users')
export class User {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ length: 200 })
  nome: string;

  @Column({ unique: true, length: 200 })
  email: string;

  @Column({ select: false })
  senha: string;

  @Column({
    type: 'enum',
    enum: UserRole,
    default: UserRole.COLABORADOR,
  })
  cargo: UserRole;

  @Column({
    type: 'enum',
    enum: Setor,
    nullable: true,
  })
  setor: Setor;

  @Column({ default: true })
  ativo: boolean;

  @Column({ nullable: true })
  avatar_url: string;

  @ManyToOne(() => Tenant, (tenant) => tenant.users)
  @JoinColumn({ name: 'tenant_id' })
  tenant: Tenant;

  @Column()
  tenant_id: string;

  @OneToMany(() => Task, (task) => task.user)
  tasks: Task[];

  @OneToMany(() => Score, (score) => score.user)
  scores: Score[];

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;

  @BeforeInsert()
  @BeforeUpdate()
  async hashPassword() {
    if (this.senha) {
      this.senha = await bcrypt.hash(this.senha, 10);
    }
  }

  async validatePassword(senha: string): Promise<boolean> {
    return bcrypt.compare(senha, this.senha);
  }
}
