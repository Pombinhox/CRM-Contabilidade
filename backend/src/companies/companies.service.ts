import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like } from 'typeorm';
import { Company } from './company.entity';

export interface CreateCompanyDto {
  nome: string;
  cnpj?: string;
  responsavel?: string;
  email?: string;
  telefone?: string;
  observacoes?: string;
}

@Injectable()
export class CompaniesService {
  constructor(
    @InjectRepository(Company)
    private companyRepo: Repository<Company>,
  ) {}

  async create(dto: CreateCompanyDto, tenant_id: string): Promise<Company> {
    const company = this.companyRepo.create({ ...dto, tenant_id });
    return this.companyRepo.save(company);
  }

  async findAll(tenant_id: string, search?: string): Promise<Company[]> {
    const where: any = { tenant_id, ativo: true };
    if (search) where.nome = Like(`%${search}%`);
    return this.companyRepo.find({ where, order: { nome: 'ASC' } });
  }

  async findOne(id: string, tenant_id: string): Promise<Company> {
    const company = await this.companyRepo.findOne({ where: { id, tenant_id } });
    if (!company) throw new NotFoundException('Empresa não encontrada');
    return company;
  }

  async update(id: string, tenant_id: string, dto: Partial<CreateCompanyDto>): Promise<Company> {
    await this.companyRepo.update({ id, tenant_id }, dto);
    return this.findOne(id, tenant_id);
  }

  async remove(id: string, tenant_id: string): Promise<void> {
    await this.companyRepo.update({ id, tenant_id }, { ativo: false });
  }
}
