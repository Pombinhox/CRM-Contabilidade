import {
  Entity, PrimaryGeneratedColumn, Column,
  CreateDateColumn, ManyToOne, JoinColumn,
} from 'typeorm';
import { User } from '../users/user.entity';
import { Task } from '../tasks/task.entity';

@Entity('scores')
export class Score {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => User, (user) => user.scores)
  @JoinColumn({ name: 'user_id' })
  user: User;

  @Column()
  user_id: string;

  @ManyToOne(() => Task, (task) => task.scores)
  @JoinColumn({ name: 'task_id' })
  task: Task;

  @Column()
  task_id: string;

  @Column({ type: 'int' })
  pontos: number;

  @Column()
  tenant_id: string;

  @CreateDateColumn()
  created_at: Date;
}
