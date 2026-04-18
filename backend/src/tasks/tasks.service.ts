import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, FindManyOptions } from 'typeorm';
import { Cron, CronExpression } from '@nestjs/schedule';
import { Task, TaskStatus, TaskPriority } from './task.entity';
import { ScoresService } from '../scores/scores.service';

export interface CreateTaskDto {
  title: string;
  descricao?: string;
  prioridade?: TaskPriority;
  setor?: string;
  data_inicio?: Date;
  prazo: Date;
  company_id?: string;
  user_id?: string;
  task_type_id?: string;
  recorrente?: boolean;
}

export interface TaskFilter {
  status?: TaskStatus;
  setor?: string;
  user_id?: string;
  company_id?: string;
  prioridade?: TaskPriority;
}

@Injectable()
export class TasksService {
  constructor(
    @InjectRepository(Task)
    private taskRepo: Repository<Task>,
    private scoresService: ScoresService,
  ) {}

  // ============================================================
  // MOTOR DE REGRAS: Calcula status automático
  // ============================================================
  private calculateStatus(prazo: Date, dataConclusao?: Date): TaskStatus {
    if (dataConclusao) return TaskStatus.CONCLUIDO;

    const hoje = new Date();
    hoje.setHours(0, 0, 0, 0);
    const prazoDate = new Date(prazo);
    prazoDate.setHours(0, 0, 0, 0);

    const diffDias = Math.ceil((prazoDate.getTime() - hoje.getTime()) / (1000 * 60 * 60 * 24));

    if (diffDias < 0) return TaskStatus.ATRASADO;
    if (diffDias <= 2) return TaskStatus.ATENCAO;
    return TaskStatus.PENDENTE;
  }

  // ============================================================
  // MOTOR DE PONTUAÇÃO
  // ============================================================
  private calculatePoints(prazo: Date, dataConclusao: Date): number {
    const prazoDate = new Date(prazo);
    prazoDate.setHours(0, 0, 0, 0);
    const conclusaoDate = new Date(dataConclusao);
    conclusaoDate.setHours(0, 0, 0, 0);

    const diffDias = Math.ceil(
      (prazoDate.getTime() - conclusaoDate.getTime()) / (1000 * 60 * 60 * 24),
    );

    if (diffDias > 0) return 10;   // antes do prazo
    if (diffDias === 0) return 5;  // no prazo
    if (diffDias >= -2) return 2;  // até 2 dias de atraso
    return -5;                      // muito atrasado
  }

  async create(dto: CreateTaskDto, tenant_id: string): Promise<Task> {
    const status = this.calculateStatus(dto.prazo);
    const task = this.taskRepo.create({ ...dto, tenant_id, status });
    return this.taskRepo.save(task);
  }

  async findAll(tenant_id: string, filters: TaskFilter = {}): Promise<Task[]> {
    const where: any = { tenant_id };
    if (filters.status) where.status = filters.status;
    if (filters.setor) where.setor = filters.setor;
    if (filters.user_id) where.user_id = filters.user_id;
    if (filters.company_id) where.company_id = filters.company_id;
    if (filters.prioridade) where.prioridade = filters.prioridade;

    return this.taskRepo.find({
      where,
      relations: ['company', 'user', 'taskType'],
      order: { prazo: 'ASC' },
    });
  }

  async findOne(id: string, tenant_id: string): Promise<Task> {
    const task = await this.taskRepo.findOne({
      where: { id, tenant_id },
      relations: ['company', 'user', 'taskType', 'scores'],
    });
    if (!task) throw new NotFoundException('Tarefa não encontrada');
    return task;
  }

  async update(id: string, tenant_id: string, dto: Partial<CreateTaskDto>): Promise<Task> {
    const task = await this.findOne(id, tenant_id);
    const updated = { ...dto };

    // Recalcula status se prazo mudou
    if (dto.prazo) {
      updated['status'] = this.calculateStatus(dto.prazo, task.data_conclusao);
    }

    await this.taskRepo.update({ id, tenant_id }, updated);
    return this.findOne(id, tenant_id);
  }

  // ============================================================
  // CONCLUIR TAREFA - aciona motor de pontuação
  // ============================================================
  async conclude(id: string, tenant_id: string): Promise<Task> {
    const task = await this.findOne(id, tenant_id);
    const now = new Date();

    await this.taskRepo.update(
      { id, tenant_id },
      { status: TaskStatus.CONCLUIDO, data_conclusao: now },
    );

    // Calcula e salva pontuação
    if (task.user_id) {
      const pontos = this.calculatePoints(task.prazo, now);
      await this.scoresService.create({
        user_id: task.user_id,
        task_id: task.id,
        pontos,
        tenant_id,
      });
    }

    return this.findOne(id, tenant_id);
  }

  async remove(id: string, tenant_id: string): Promise<void> {
    await this.taskRepo.update({ id, tenant_id }, { status: TaskStatus.CANCELADO });
  }

  // ============================================================
  // CRON JOB: Atualiza status diariamente às 6h
  // ============================================================
  @Cron(CronExpression.EVERY_DAY_AT_6AM)
  async updateStatusCron(): Promise<void> {
    console.log('⏰ [CRON] Atualizando status das tarefas...');

    const tasks = await this.taskRepo.find({
      where: [
        { status: TaskStatus.PENDENTE },
        { status: TaskStatus.ATENCAO },
        { status: TaskStatus.EM_ANDAMENTO },
      ],
    });

    for (const task of tasks) {
      const newStatus = this.calculateStatus(task.prazo);
      if (newStatus !== task.status) {
        await this.taskRepo.update(task.id, { status: newStatus });
      }
    }

    console.log(`✅ [CRON] ${tasks.length} tarefas verificadas`);
  }

  // ============================================================
  // CRON JOB: Gera tarefas recorrentes no dia 1 de cada mês
  // ============================================================
  @Cron('0 7 1 * *') // Dia 1 de cada mês às 7h
  async generateRecurringTasks(): Promise<void> {
    console.log('🔁 [CRON] Gerando tarefas recorrentes...');

    const recorrentes = await this.taskRepo.find({
      where: { recorrente: true, status: TaskStatus.CONCLUIDO },
      relations: ['taskType'],
    });

    const hoje = new Date();
    let geradas = 0;

    for (const task of recorrentes) {
      // Calcula próximo vencimento baseado no tipo de tarefa
      const proxPrazo = new Date(hoje.getFullYear(), hoje.getMonth(), task.taskType?.dia_vencimento || 30);

      // Verifica se já existe tarefa para este mês
      const jaExiste = await this.taskRepo.findOne({
        where: {
          recorrencia_origem_id: task.id,
          tenant_id: task.tenant_id,
        },
      });

      if (!jaExiste) {
        await this.taskRepo.save(
          this.taskRepo.create({
            title: task.title,
            descricao: task.descricao,
            setor: task.setor,
            prazo: proxPrazo,
            company_id: task.company_id,
            user_id: task.user_id,
            task_type_id: task.task_type_id,
            tenant_id: task.tenant_id,
            recorrente: true,
            recorrencia_origem_id: task.id,
            status: TaskStatus.PENDENTE,
            prioridade: task.prioridade,
          }),
        );
        geradas++;
      }
    }

    console.log(`✅ [CRON] ${geradas} tarefas recorrentes geradas`);
  }

  // Busca tarefas vencendo em breve (para alertas)
  async findExpiringSoon(tenant_id: string, dias: number = 2): Promise<Task[]> {
    const hoje = new Date();
    const limite = new Date();
    limite.setDate(hoje.getDate() + dias);

    return this.taskRepo
      .createQueryBuilder('task')
      .leftJoinAndSelect('task.user', 'user')
      .leftJoinAndSelect('task.company', 'company')
      .where('task.tenant_id = :tenant_id', { tenant_id })
      .andWhere('task.status NOT IN (:...status)', {
        status: [TaskStatus.CONCLUIDO, TaskStatus.CANCELADO],
      })
      .andWhere('task.prazo BETWEEN :hoje AND :limite', {
        hoje: hoje.toISOString().split('T')[0],
        limite: limite.toISOString().split('T')[0],
      })
      .getMany();
  }

  async findOverdue(tenant_id: string): Promise<Task[]> {
    const hoje = new Date();

    return this.taskRepo
      .createQueryBuilder('task')
      .leftJoinAndSelect('task.user', 'user')
      .leftJoinAndSelect('task.company', 'company')
      .where('task.tenant_id = :tenant_id', { tenant_id })
      .andWhere('task.status = :status', { status: TaskStatus.ATRASADO })
      .andWhere('task.prazo < :hoje', { hoje: hoje.toISOString().split('T')[0] })
      .getMany();
  }
}
