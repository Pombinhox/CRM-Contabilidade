import {
  Controller, Get, Post, Put, Delete,
  Body, Param, Query, UseGuards, Request,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags, ApiQuery } from '@nestjs/swagger';
import { CompaniesService, CreateCompanyDto } from './companies.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@ApiTags('Companies')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('companies')
export class CompaniesController {
  constructor(private readonly companiesService: CompaniesService) {}

  @Get()
  @ApiQuery({ name: 'search', required: false })
  findAll(@Request() req, @Query('search') search?: string) {
    return this.companiesService.findAll(req.user.tenant_id, search);
  }

  @Get(':id')
  findOne(@Param('id') id: string, @Request() req) {
    return this.companiesService.findOne(id, req.user.tenant_id);
  }

  @Post()
  create(@Body() dto: CreateCompanyDto, @Request() req) {
    return this.companiesService.create(dto, req.user.tenant_id);
  }

  @Put(':id')
  update(@Param('id') id: string, @Body() dto: Partial<CreateCompanyDto>, @Request() req) {
    return this.companiesService.update(id, req.user.tenant_id, dto);
  }

  @Delete(':id')
  remove(@Param('id') id: string, @Request() req) {
    return this.companiesService.remove(id, req.user.tenant_id);
  }
}
