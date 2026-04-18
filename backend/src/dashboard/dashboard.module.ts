import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Task } from '../tasks/task.entity';
import { Score } from '../scores/score.entity';
import { User } from '../users/user.entity';
import { Company } from '../companies/company.entity';
import { DashboardService } from './dashboard.service';
import { DashboardController } from './dashboard.controller';

@Module({
  imports: [TypeOrmModule.forFeature([Task, Score, User, Company])],
  providers: [DashboardService],
  controllers: [DashboardController],
})
export class DashboardModule {}
