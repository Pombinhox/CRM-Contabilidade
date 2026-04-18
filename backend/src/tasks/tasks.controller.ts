import {
  Controller, Get, Post, Put, Patch, Delete,
  Body, Param, Query, UseGuards, Request,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags, ApiQuery } from '@nestjs/swagger';
import { TasksService, CreateTaskDto, TaskFilter } from './tasks.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { TaskStatus, TaskPriority } from './task.entity';

@ApiTags('Tasks')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('tasks')
export class TasksController {
  constructor(private readonly tasksService: TasksService) {}

  @Get()
  findAll(
    @Request() req,
    @Query('status') status?: TaskStatus,
    @Query('setor') setor?: string,
    @Query('user_id') user_id?: string,
    @Query('company_id') company_id?: string,
    @Query('prioridade') prioridade?: TaskPriority,
  ) {
    const filters: TaskFilter = { status, setor, user_id, company_id, prioridade };
    // Colaborador só vê suas próprias tarefas
    if (req.user.cargo === 'colaborador') filters.user_id = req.user.id;
    return this.tasksService.findAll(req.user.tenant_id, filters);
  }

  @Get('expiring')
  findExpiring(@Request() req, @Query('dias') dias?: number) {
    return this.tasksService.findExpiringSoon(req.user.tenant_id, dias || 2);
  }

  @Get('overdue')
  findOverdue(@Request() req) {
    return this.tasksService.findOverdue(req.user.tenant_id);
  }

  @Get(':id')
  findOne(@Param('id') id: string, @Request() req) {
    return this.tasksService.findOne(id, req.user.tenant_id);
  }

  @Post()
  create(@Body() dto: CreateTaskDto, @Request() req) {
    return this.tasksService.create(dto, req.user.tenant_id);
  }

  @Put(':id')
  update(@Param('id') id: string, @Body() dto: Partial<CreateTaskDto>, @Request() req) {
    return this.tasksService.update(id, req.user.tenant_id, dto);
  }

  @Patch(':id/conclude')
  conclude(@Param('id') id: string, @Request() req) {
    return this.tasksService.conclude(id, req.user.tenant_id);
  }

  @Delete(':id')
  remove(@Param('id') id: string, @Request() req) {
    return this.tasksService.remove(id, req.user.tenant_id);
  }
}
