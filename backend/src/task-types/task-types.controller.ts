import {
  Controller, Get, Post, Put, Delete,
  Body, Param, UseGuards, Request,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { TaskTypesService, CreateTaskTypeDto } from './task-types.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@ApiTags('TaskTypes')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('task-types')
export class TaskTypesController {
  constructor(private readonly taskTypesService: TaskTypesService) {}

  @Get()
  findAll(@Request() req) {
    return this.taskTypesService.findAll(req.user.tenant_id);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.taskTypesService.findOne(id);
  }

  @Post()
  create(@Body() dto: CreateTaskTypeDto, @Request() req) {
    return this.taskTypesService.create(dto, req.user.tenant_id);
  }

  @Put(':id')
  update(@Param('id') id: string, @Body() dto: Partial<CreateTaskTypeDto>, @Request() req) {
    return this.taskTypesService.update(id, req.user.tenant_id, dto);
  }

  @Delete(':id')
  remove(@Param('id') id: string, @Request() req) {
    return this.taskTypesService.remove(id, req.user.tenant_id);
  }
}
