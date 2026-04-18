import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Score } from './score.entity';

export interface CreateScoreDto {
  user_id: string;
  task_id: string;
  pontos: number;
  tenant_id: string;
}

export interface UserRanking {
  user_id: string;
  nome: string;
  total_pontos: number;
  tarefas_concluidas: number;
}

@Injectable()
export class ScoresService {
  constructor(
    @InjectRepository(Score)
    private scoreRepo: Repository<Score>,
  ) {}

  async create(dto: CreateScoreDto): Promise<Score> {
    const score = this.scoreRepo.create(dto);
    return this.scoreRepo.save(score);
  }

  async getRanking(tenant_id: string): Promise<UserRanking[]> {
    const result = await this.scoreRepo
      .createQueryBuilder('score')
      .leftJoinAndSelect('score.user', 'user')
      .where('score.tenant_id = :tenant_id', { tenant_id })
      .select([
        'score.user_id as user_id',
        'user.nome as nome',
        'SUM(score.pontos) as total_pontos',
        'COUNT(score.id) as tarefas_concluidas',
      ])
      .groupBy('score.user_id')
      .orderBy('total_pontos', 'DESC')
      .getRawMany();

    return result;
  }

  async getUserScore(user_id: string, tenant_id: string): Promise<number> {
    const result = await this.scoreRepo
      .createQueryBuilder('score')
      .where('score.user_id = :user_id', { user_id })
      .andWhere('score.tenant_id = :tenant_id', { tenant_id })
      .select('SUM(score.pontos)', 'total')
      .getRawOne();

    return parseInt(result?.total || '0');
  }

  async getHistory(user_id: string, tenant_id: string): Promise<Score[]> {
    return this.scoreRepo.find({
      where: { user_id, tenant_id },
      relations: ['task'],
      order: { created_at: 'DESC' },
      take: 50,
    });
  }
}
