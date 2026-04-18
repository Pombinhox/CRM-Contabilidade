import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { TaskStatus, TaskPriority } from '@/types';
import { format, formatDistanceToNow, isPast, parseISO } from 'date-fns';
import { ptBR } from 'date-fns/locale';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// ============================================================
// STATUS
// ============================================================
export const statusConfig: Record<TaskStatus, { label: string; color: string; bg: string }> = {
  [TaskStatus.PENDENTE]: {
    label: 'Pendente',
    color: 'text-slate-600',
    bg: 'bg-slate-100',
  },
  [TaskStatus.EM_ANDAMENTO]: {
    label: 'Em Andamento',
    color: 'text-blue-700',
    bg: 'bg-blue-100',
  },
  [TaskStatus.ATENCAO]: {
    label: 'Atenção',
    color: 'text-orange-700',
    bg: 'bg-orange-100',
  },
  [TaskStatus.ATRASADO]: {
    label: 'Atrasado',
    color: 'text-red-700',
    bg: 'bg-red-100',
  },
  [TaskStatus.CONCLUIDO]: {
    label: 'Concluído',
    color: 'text-green-700',
    bg: 'bg-green-100',
  },
  [TaskStatus.CANCELADO]: {
    label: 'Cancelado',
    color: 'text-gray-500',
    bg: 'bg-gray-100',
  },
};

export const priorityConfig: Record<TaskPriority, { label: string; color: string; dot: string }> = {
  [TaskPriority.BAIXA]: { label: 'Baixa', color: 'text-slate-500', dot: 'bg-slate-400' },
  [TaskPriority.MEDIA]: { label: 'Média', color: 'text-blue-600', dot: 'bg-blue-500' },
  [TaskPriority.ALTA]: { label: 'Alta', color: 'text-orange-600', dot: 'bg-orange-500' },
  [TaskPriority.URGENTE]: { label: 'Urgente', color: 'text-red-600', dot: 'bg-red-500' },
};

// ============================================================
// DATES
// ============================================================
export function formatDate(date: string | Date) {
  if (!date) return '-';
  const d = typeof date === 'string' ? parseISO(date) : date;
  return format(d, 'dd/MM/yyyy', { locale: ptBR });
}

export function formatDateTime(date: string | Date) {
  if (!date) return '-';
  const d = typeof date === 'string' ? parseISO(date) : date;
  return format(d, "dd/MM/yyyy 'às' HH:mm", { locale: ptBR });
}

export function timeFromNow(date: string | Date) {
  const d = typeof date === 'string' ? parseISO(date) : date;
  return formatDistanceToNow(d, { addSuffix: true, locale: ptBR });
}

export function isOverdue(date: string) {
  return isPast(parseISO(date));
}

// ============================================================
// FORMATTERS
// ============================================================
export function formatCNPJ(cnpj: string): string {
  const clean = cnpj.replace(/\D/g, '');
  return clean.replace(/(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})/, '$1.$2.$3/$4-$5');
}

export function getInitials(nome: string): string {
  return nome
    .split(' ')
    .slice(0, 2)
    .map((n) => n[0])
    .join('')
    .toUpperCase();
}

export function pontosLabel(pontos: number): string {
  if (pontos === 10) return '🏆 Antes do prazo (+10)';
  if (pontos === 5) return '✅ No prazo (+5)';
  if (pontos === 2) return '⚠️ Leve atraso (+2)';
  if (pontos < 0) return `❌ Muito atrasado (${pontos})`;
  return `${pontos > 0 ? '+' : ''}${pontos}`;
}
