import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Cron, CronExpression } from '@nestjs/schedule';
import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';
import { Task, TaskStatus } from '../tasks/task.entity';
import { User } from '../users/user.entity';

@Injectable()
export class AlertsService {
  private readonly logger = new Logger(AlertsService.name);
  private transporter: nodemailer.Transporter;

  constructor(
    @InjectRepository(Task) private taskRepo: Repository<Task>,
    @InjectRepository(User) private userRepo: Repository<User>,
    private config: ConfigService,
  ) {
    this.transporter = nodemailer.createTransport({
      host: this.config.get('MAIL_HOST', 'smtp.gmail.com'),
      port: this.config.get<number>('MAIL_PORT', 587),
      secure: false,
      auth: {
        user: this.config.get('MAIL_USER'),
        pass: this.config.get('MAIL_PASS'),
      },
    });
  }

  async sendEmail(to: string, subject: string, html: string): Promise<void> {
    try {
      await this.transporter.sendMail({
        from: `"Dica Gestor" <${this.config.get('MAIL_USER')}>`,
        to,
        subject,
        html,
      });
      this.logger.log(`📧 Email enviado para ${to}`);
    } catch (error) {
      this.logger.error(`❌ Erro ao enviar email: ${error.message}`);
    }
  }

  // ============================================================
  // CRON: Alertas diários às 8h
  // ============================================================
  @Cron('0 8 * * *')
  async sendDailyAlerts(): Promise<void> {
    this.logger.log('🔔 [CRON] Enviando alertas diários...');

    const hoje = new Date();
    const em2Dias = new Date();
    em2Dias.setDate(hoje.getDate() + 2);

    // Busca tarefas vencendo em até 2 dias
    const tarefasUrgentes = await this.taskRepo
      .createQueryBuilder('task')
      .leftJoinAndSelect('task.user', 'user')
      .leftJoinAndSelect('task.company', 'company')
      .where('task.status NOT IN (:...status)', {
        status: [TaskStatus.CONCLUIDO, TaskStatus.CANCELADO],
      })
      .andWhere('task.prazo BETWEEN :hoje AND :em2Dias', {
        hoje: hoje.toISOString().split('T')[0],
        em2Dias: em2Dias.toISOString().split('T')[0],
      })
      .getMany();

    // Agrupa por usuário
    const porUsuario = new Map<string, { user: User; tasks: Task[] }>();
    for (const task of tarefasUrgentes) {
      if (!task.user) continue;
      if (!porUsuario.has(task.user_id)) {
        porUsuario.set(task.user_id, { user: task.user, tasks: [] });
      }
      porUsuario.get(task.user_id).tasks.push(task);
    }

    // Envia email para cada colaborador
    for (const [, { user, tasks }] of porUsuario) {
      if (!user.email) continue;

      const taskList = tasks
        .map(
          (t) =>
            `<li><strong>${t.title}</strong> - Prazo: ${new Date(t.prazo).toLocaleDateString('pt-BR')} | ${t.company?.nome || 'Sem empresa'}</li>`,
        )
        .join('');

      const html = `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <div style="background: #1e40af; padding: 20px; border-radius: 8px 8px 0 0;">
            <h1 style="color: white; margin: 0; font-size: 20px;">⚡ Dica Gestor — Alertas do Dia</h1>
          </div>
          <div style="background: #f8fafc; padding: 24px; border-radius: 0 0 8px 8px;">
            <p>Olá, <strong>${user.nome}</strong>!</p>
            <p>Você tem <strong>${tasks.length} tarefa(s)</strong> vencendo nos próximos 2 dias:</p>
            <ul style="background: white; padding: 16px 16px 16px 32px; border-radius: 8px; border: 1px solid #e2e8f0;">
              ${taskList}
            </ul>
            <p style="margin-top: 16px;">
              <a href="${this.config.get('FRONTEND_URL')}/tasks" 
                 style="background: #1e40af; color: white; padding: 10px 20px; border-radius: 6px; text-decoration: none;">
                Ver Tarefas
              </a>
            </p>
            <p style="color: #64748b; font-size: 12px; margin-top: 24px;">Dica Gestor — ERP de Execução Contábil</p>
          </div>
        </div>
      `;

      await this.sendEmail(user.email, `⚡ ${tasks.length} tarefa(s) vencendo em breve`, html);
    }

    // Alertas de tarefas atrasadas para admins
    const atrasadas = await this.taskRepo.find({
      where: { status: TaskStatus.ATRASADO },
      relations: ['user', 'company', 'tenant'],
    });

    this.logger.log(`✅ [CRON] ${tarefasUrgentes.length} alertas enviados, ${atrasadas.length} atrasadas`);
  }

  async getAlertsSummary(tenant_id: string) {
    const hoje = new Date();
    const em2Dias = new Date();
    em2Dias.setDate(hoje.getDate() + 2);

    const [atrasadas, vencendoHoje, vencendoEm2Dias] = await Promise.all([
      this.taskRepo.count({ where: { tenant_id, status: TaskStatus.ATRASADO } }),
      this.taskRepo
        .createQueryBuilder('task')
        .where('task.tenant_id = :tenant_id', { tenant_id })
        .andWhere('DATE(task.prazo) = CURDATE()')
        .andWhere('task.status != :status', { status: TaskStatus.CONCLUIDO })
        .getCount(),
      this.taskRepo
        .createQueryBuilder('task')
        .where('task.tenant_id = :tenant_id', { tenant_id })
        .andWhere('task.prazo BETWEEN :hoje AND :em2Dias', {
          hoje: hoje.toISOString().split('T')[0],
          em2Dias: em2Dias.toISOString().split('T')[0],
        })
        .andWhere('task.status NOT IN (:...status)', {
          status: [TaskStatus.CONCLUIDO, TaskStatus.CANCELADO],
        })
        .getCount(),
    ]);

    return { atrasadas, vencendoHoje, vencendoEm2Dias };
  }
}
