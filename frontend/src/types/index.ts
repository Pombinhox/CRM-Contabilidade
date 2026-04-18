// ============================================================
// ENUMS
// ============================================================
export enum UserRole {
  ADMIN = 'admin',
  COLABORADOR = 'colaborador',
  CLIENTE = 'cliente',
}

export enum Setor {
  FISCAL = 'fiscal',
  CONTABIL = 'contabil',
  PESSOAL = 'pessoal',
  SOCIETARIO = 'societario',
  FINANCEIRO = 'financeiro',
}

export enum TaskStatus {
  PENDENTE = 'pendente',
  EM_ANDAMENTO = 'em_andamento',
  ATENCAO = 'atencao',
  ATRASADO = 'atrasado',
  CONCLUIDO = 'concluido',
  CANCELADO = 'cancelado',
}

export enum TaskPriority {
  BAIXA = 'baixa',
  MEDIA = 'media',
  ALTA = 'alta',
  URGENTE = 'urgente',
}

export enum Frequencia {
  DIARIA = 'diaria',
  SEMANAL = 'semanal',
  QUINZENAL = 'quinzenal',
  MENSAL = 'mensal',
  TRIMESTRAL = 'trimestral',
  SEMESTRAL = 'semestral',
  ANUAL = 'anual',
}

// ============================================================
// ENTITIES
// ============================================================
export interface Tenant {
  id: string;
  nome: string;
  slug: string;
  plano: string;
  ativo: boolean;
  created_at: string;
}

export interface User {
  id: string;
  nome: string;
  email: string;
  cargo: UserRole;
  setor?: Setor;
  ativo: boolean;
  tenant_id: string;
  created_at: string;
}

export interface Company {
  id: string;
  nome: string;
  cnpj?: string;
  responsavel?: string;
  email?: string;
  telefone?: string;
  ativo: boolean;
  tenant_id: string;
  created_at: string;
}

export interface TaskType {
  id: string;
  nome: string;
  setor?: string;
  frequencia: Frequencia;
  dia_vencimento?: number;
  descricao?: string;
  pontos_base: number;
}

export interface Task {
  id: string;
  title: string;
  descricao?: string;
  status: TaskStatus;
  prioridade: TaskPriority;
  setor?: string;
  data_inicio?: string;
  prazo: string;
  data_conclusao?: string;
  recorrente: boolean;
  company?: Company;
  company_id?: string;
  user?: User;
  user_id?: string;
  taskType?: TaskType;
  task_type_id?: string;
  tenant_id: string;
  created_at: string;
}

export interface Score {
  id: string;
  user_id: string;
  task_id: string;
  pontos: number;
  created_at: string;
}

// ============================================================
// AUTH
// ============================================================
export interface AuthUser {
  id: string;
  nome: string;
  email: string;
  cargo: UserRole;
  setor?: Setor;
  tenant_id: string;
}

export interface LoginResponse {
  access_token: string;
  user: AuthUser;
}

// ============================================================
// DASHBOARD
// ============================================================
export interface DashboardResumo {
  totalTasks: number;
  concluidas: number;
  atrasadas: number;
  emAtencao: number;
  pendentes: number;
  emAndamento: number;
  percentualNoPrazo: number;
  totalColaboradores: number;
  totalEmpresas: number;
}

export interface RankingItem {
  user_id: string;
  nome: string;
  setor: string;
  total_pontos: number;
  tarefas_concluidas: number;
}

export interface AdminDashboard {
  resumo: DashboardResumo;
  ranking: RankingItem[];
  gargalosPorSetor: { setor: string; total: number }[];
  tasksByStatus: { status: TaskStatus; total: number }[];
  slaClientes: {
    company_id: string;
    empresa: string;
    total_tarefas: number;
    atrasadas: number;
    concluidas: number;
  }[];
}

export interface ColaboradorDashboard {
  resumo: {
    minhasTarefas: number;
    concluidas: number;
    atrasadas: number;
    emAtencao: number;
    totalPontos: number;
  };
  posicaoRanking: number;
  proximasTarefas: Task[];
}
