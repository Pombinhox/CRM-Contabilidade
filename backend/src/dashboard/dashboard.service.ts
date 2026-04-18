import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Task, TaskStatus } from '../tasks/task.entity';
import { Score } from '../scores/score.entity';
import { User } from '../users/user.entity';
import { Company } from '../companies/company.entity';

@Injectable()
export class DashboardService {
  constructor(
    @InjectRepository(Task) private taskRepo: Repository<Task>,
    @InjectRepository(Score) private scoreRepo: Repository<Score>,
    @InjectRepository(User) private userRepo: Repository<User>,
    @InjectRepository(Company) private companyRepo: Repository<Company>,
  ) {}

  async getAdminDashboard(tenant_id: string) {
    const [
      totalTasks,
      concluidasHoje,
      atrasadas,
      emAtencao,
      pendentes,
      emAndamento,
    ] = await Promise.all([
      this.taskRepo.count({ where: { tenant_id } }),
      this.taskRepo.count({ where: { tenant_id, status: TaskStatus.CONCLUIDO } }),
      this.taskRepo.count({ where: { tenant_id, status: TaskStatus.ATRASADO } }),
      this.taskRepo.count({ where: { tenant_id, status: TaskStatus.ATENCAO } }),
      this.taskRepo.count({ where: { tenant_id, status: TaskStatus.PENDENTE } }),
      this.taskRepo.count({ where: { tenant_id, status: TaskStatus.EM_ANDAMENTO } }),
    ]);

    const percentualNoPrazo =
      totalTasks > 0 ? Math.round((concluidasHoje / totalTasks) * 100) : 0;

    // Ranking de colaboradores
    const ranking = await this.scoreRepo
      .createQueryBuilder('score')
      .leftJoinAndSelect('score.user', 'user')
      .where('score.tenant_id = :tenant_id', { tenant_id })
      .select([
        'user.id as user_id',
        'user.nome as nome',
        'user.setor as setor',
        'SUM(score.pontos) as total_pontos',
        'COUNT(score.id) as tarefas_concluidas',
      ])
      .groupBy('score.user_id')
      .orderBy('total_pontos', 'DESC')
      .limit(10)
      .getRawMany();

    // Gargalos por setor
    const gargalosPorSetor = await this.taskRepo
      .createQueryBuilder('task')
      .where('task.tenant_id = :tenant_id', { tenant_id })
      .andWhere('task.status IN (:...status)', {
        status: [TaskStatus.ATRASADO, TaskStatus.ATENCAO],
      })
      .select(['task.setor as setor', 'COUNT(*) as total'])
      .groupBy('task.setor')
      .orderBy('total', 'DESC')
      .getRawMany();

    // Tarefas por status
    const tasksByStatus = await this.taskRepo
      .createQueryBuilder('task')
      .where('task.tenant_id = :tenant_id', { tenant_id })
      .select(['task.status as status', 'COUNT(*) as total'])
      .groupBy('task.status')
      .getRawMany();

    // SLA por cliente (top 10 com mais tarefas atrasadas)
    const slaClientes = await this.taskRepo
      .createQueryBuilder('task')
      .leftJoinAndSelect('task.company', 'company')
      .where('task.tenant_id = :tenant_id', { tenant_id })
      .andWhere('company.id IS NOT NULL')
      .select([
        'company.id as company_id',
        'company.nome as empresa',
        'COUNT(task.id) as total_tarefas',
        `SUM(CASE WHEN task.status = 'atrasado' THEN 1 ELSE 0 END) as atrasadas`,
        `SUM(CASE WHEN task.status = 'concluido' THEN 1 ELSE 0 END) as concluidas`,
      ])
      .groupBy('company.id')
      .orderBy('atrasadas', 'DESC')
      .limit(10)
      .getRawMany();

    const totalColaboradores = await this.userRepo.count({ where: { tenant_id, ativo: true } });
    const totalEmpresas = await this.companyRepo.count({ where: { tenant_id, ativo: true } });

    return {
      resumo: {
        totalTasks,
        concluidas: concluidasHoje,
        atrasadas,
        emAtencao,
        pendentes,
        emAndamento,
        percentualNoPrazo,
        totalColaboradores,
        totalEmpresas,
      },
      ranking,
      gargalosPorSetor,
      tasksByStatus,
      slaClientes,
    };
  }

  async getColaboradorDashboard(user_id: string, tenant_id: string) {
    const [minhasTarefas, concluidas, atrasadas, emAtencao] = await Promise.all([
      this.taskRepo.count({ where: { user_id, tenant_id } }),
      this.taskRepo.count({ where: { user_id, tenant_id, status: TaskStatus.CONCLUIDO } }),
      this.taskRepo.count({ where: { user_id, tenant_id, status: TaskStatus.ATRASADO } }),
      this.taskRepo.count({ where: { user_id, tenant_id, status: TaskStatus.ATENCAO } }),
    ]);

    const scoreResult = await this.scoreRepo
      .createQueryBuilder('score')
      .where('score.user_id = :user_id', { user_id })
      .andWhere('score.tenant_id = :tenant_id', { tenant_id })
      .select('SUM(score.pontos)', 'total')
      .getRawOne();

    const totalPontos = parseInt(scoreResult?.total || '0');

    const proximasTarefas = await this.taskRepo.find({
      where: {
        user_id,
        tenant_id,
        status: TaskStatus.PENDENTE,
      },
      relations: ['company', 'taskType'],
      order: { prazo: 'ASC' },
      take: 5,
    });

    const posicaoRanking = await this.scoreRepo
      .createQueryBuilder('score')
      .where('score.tenant_id = :tenant_id', { tenant_id })
      .select(['score.user_id', 'SUM(score.pontos) as total'])
      .groupBy('score.user_id')
      .orderBy('total', 'DESC')
      .getRawMany();

    const posicao = posicaoRanking.findIndex((r) => r.user_id === user_id) + 1;

    return {
      resumo: { minhasTarefas, concluidas, atrasadas, emAtencao, totalPontos },
      posicaoRanking: posicao || posicaoRanking.length + 1,
      proximasTarefas,
    };
  }
}
