import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Or, IsNull } from 'typeorm';
import { TaskType, Frequencia } from './task-type.entity';

export interface CreateTaskTypeDto {
  nome: string;
  setor?: string;
  frequencia?: Frequencia;
  dia_vencimento?: number;
  descricao?: string;
  pontos_base?: number;
}

@Injectable()
export class TaskTypesService {
  constructor(
    @InjectRepository(TaskType)
    private taskTypeRepo: Repository<TaskType>,
  ) {}

  async create(dto: CreateTaskTypeDto, tenant_id: string): Promise<TaskType> {
    const taskType = this.taskTypeRepo.create({ ...dto, tenant_id });
    return this.taskTypeRepo.save(taskType);
  }

  async findAll(tenant_id: string): Promise<TaskType[]> {
    // Retorna tipos globais (sem tenant) + tipos do tenant
    return this.taskTypeRepo.find({
      where: [{ tenant_id }, { tenant_id: null }],
      order: { nome: 'ASC' },
    });
  }

  async findOne(id: string): Promise<TaskType> {
    const type = await this.taskTypeRepo.findOne({ where: { id } });
    if (!type) throw new NotFoundException('Tipo de tarefa não encontrado');
    return type;
  }

  async update(id: string, tenant_id: string, dto: Partial<CreateTaskTypeDto>): Promise<TaskType> {
    await this.taskTypeRepo.update({ id, tenant_id }, dto);
    return this.findOne(id);
  }

  async remove(id: string, tenant_id: string): Promise<void> {
    await this.taskTypeRepo.update({ id, tenant_id }, { ativo: false });
  }

  // Seed padrões contábeis
  async seedDefaults(): Promise<void> {
    const defaults = [
      { nome: 'PGDAS-D', setor: 'fiscal', frequencia: Frequencia.MENSAL, dia_vencimento: 20 },
      { nome: 'DCTF', setor: 'fiscal', frequencia: Frequencia.MENSAL, dia_vencimento: 15 },
      { nome: 'EFD Contribuições', setor: 'fiscal', frequencia: Frequencia.MENSAL, dia_vencimento: 10 },
      { nome: 'SPED Fiscal', setor: 'fiscal', frequencia: Frequencia.MENSAL, dia_vencimento: 15 },
      { nome: 'Folha de Pagamento', setor: 'pessoal', frequencia: Frequencia.MENSAL, dia_vencimento: 5 },
      { nome: 'eSocial', setor: 'pessoal', frequencia: Frequencia.MENSAL, dia_vencimento: 7 },
      { nome: 'FGTS', setor: 'pessoal', frequencia: Frequencia.MENSAL, dia_vencimento: 7 },
      { nome: 'INSS', setor: 'pessoal', frequencia: Frequencia.MENSAL, dia_vencimento: 20 },
      { nome: 'Balanço Anual', setor: 'contabil', frequencia: Frequencia.ANUAL, dia_vencimento: 30 },
      { nome: 'IRPJ', setor: 'fiscal', frequencia: Frequencia.TRIMESTRAL, dia_vencimento: 30 },
    ];

    for (const item of defaults) {
      const exists = await this.taskTypeRepo.findOne({
        where: { nome: item.nome, tenant_id: null },
      });
      if (!exists) {
        await this.taskTypeRepo.save(this.taskTypeRepo.create({ ...item, tenant_id: null }));
      }
    }
  }
}
