import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ScheduleModule } from '@nestjs/schedule';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { TenantsModule } from './tenants/tenants.module';
import { CompaniesModule } from './companies/companies.module';
import { TasksModule } from './tasks/tasks.module';
import { TaskTypesModule } from './task-types/task-types.module';
import { ScoresModule } from './scores/scores.module';
import { DashboardModule } from './dashboard/dashboard.module';
import { AlertsModule } from './alerts/alerts.module';

// Entities
import { Tenant } from './tenants/tenant.entity';
import { User } from './users/user.entity';
import { Company } from './companies/company.entity';
import { TaskType } from './task-types/task-type.entity';
import { Task } from './tasks/task.entity';
import { Score } from './scores/score.entity';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),

    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (config: ConfigService) => ({
        type: 'mysql',
        host: config.get('DB_HOST', 'localhost'),
        port: config.get<number>('DB_PORT', 3306),
        username: config.get('DB_USERNAME', 'root'),
        password: config.get('DB_PASSWORD', ''),
        database: config.get('DB_DATABASE', 'dica_gestor'),
        entities: [Tenant, User, Company, TaskType, Task, Score],
        synchronize: config.get('NODE_ENV') !== 'production', // Auto-migrate em dev
        logging: config.get('NODE_ENV') === 'development',
      }),
      inject: [ConfigService],
    }),

    ScheduleModule.forRoot(),

    AuthModule,
    UsersModule,
    TenantsModule,
    CompaniesModule,
    TasksModule,
    TaskTypesModule,
    ScoresModule,
    DashboardModule,
    AlertsModule,
  ],
})
export class AppModule {}
