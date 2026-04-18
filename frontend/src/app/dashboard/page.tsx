'use client';
import { useQuery } from '@tanstack/react-query';
import { dashboardApi } from '@/lib/api';
import { useAuth } from '@/hooks/useAuth';
import { AppLayout } from '@/components/layout/AppLayout';
import { Topbar } from '@/components/layout/Topbar';
import { StatCard, PageLoader, StatusBadge, PriorityBadge } from '@/components/ui/index';
import {
  CheckSquare, AlertTriangle, Clock, Users,
  Building2, TrendingUp, Trophy, Target,
} from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip,
  ResponsiveContainer, PieChart, Pie, Cell, Legend,
} from 'recharts';
import { formatDate } from '@/lib/utils';
import { AdminDashboard, ColaboradorDashboard } from '@/types';

const STATUS_COLORS: Record<string, string> = {
  pendente: '#94a3b8',
  em_andamento: '#3b82f6',
  atencao: '#f97316',
  atrasado: '#ef4444',
  concluido: '#10b981',
  cancelado: '#d1d5db',
};

export default function DashboardPage() {
  const { user, isAdmin } = useAuth();
  const { data, isLoading } = useQuery({
    queryKey: ['dashboard'],
    queryFn: dashboardApi.get,
    refetchInterval: 60_000,
  });

  if (isLoading) return (
    <AppLayout>
      <Topbar title="Dashboard" />
      <div className="p-6"><PageLoader /></div>
    </AppLayout>
  );

  if (isAdmin) return <AdminDashboardView data={data as AdminDashboard} />;
  return <ColaboradorDashboardView data={data as ColaboradorDashboard} user={user} />;
}

function AdminDashboardView({ data }: { data: AdminDashboard }) {
  if (!data) return null;
  const { resumo, ranking, gargalosPorSetor, tasksByStatus, slaClientes } = data;

  const pieData = tasksByStatus?.map((s) => ({
    name: s.status,
    value: Number(s.total),
    fill: STATUS_COLORS[s.status] || '#94a3b8',
  })) || [];

  return (
    <AppLayout>
      <Topbar title="Dashboard" subtitle="Visão geral do escritório" />
      <div className="p-6 space-y-6">

        {/* Stat Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard label="Total de Tarefas" value={resumo.totalTasks} icon={<CheckSquare className="w-5 h-5" />} color="blue" />
          <StatCard label="Concluídas" value={resumo.concluidas} icon={<TrendingUp className="w-5 h-5" />} color="green" sub={`${resumo.percentualNoPrazo}% no prazo`} />
          <StatCard label="Atrasadas" value={resumo.atrasadas} icon={<AlertTriangle className="w-5 h-5" />} color="red" />
          <StatCard label="Atenção" value={resumo.emAtencao} icon={<Clock className="w-5 h-5" />} color="orange" sub="vence em 2 dias" />
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard label="Pendentes" value={resumo.pendentes} icon={<Target className="w-5 h-5" />} color="slate" />
          <StatCard label="Em Andamento" value={resumo.emAndamento} icon={<Clock className="w-5 h-5" />} color="blue" />
          <StatCard label="Colaboradores" value={resumo.totalColaboradores} icon={<Users className="w-5 h-5" />} color="slate" />
          <StatCard label="Empresas" value={resumo.totalEmpresas} icon={<Building2 className="w-5 h-5" />} color="slate" />
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Gráfico pizza */}
          <div className="card p-5">
            <h3 className="text-sm font-semibold text-slate-700 mb-4">Status das Tarefas</h3>
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie data={pieData} cx="50%" cy="50%" innerRadius={50} outerRadius={80} dataKey="value">
                  {pieData.map((entry, i) => (
                    <Cell key={i} fill={entry.fill} />
                  ))}
                </Pie>
                <Tooltip formatter={(v, n) => [v, n]} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>

          {/* Gargalos por setor */}
          <div className="card p-5">
            <h3 className="text-sm font-semibold text-slate-700 mb-4">Gargalos por Setor</h3>
            {gargalosPorSetor?.length > 0 ? (
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={gargalosPorSetor} layout="vertical" margin={{ left: 8 }}>
                  <XAxis type="number" tick={{ fontSize: 11 }} />
                  <YAxis type="category" dataKey="setor" tick={{ fontSize: 11 }} width={70} />
                  <Tooltip />
                  <Bar dataKey="total" fill="#ef4444" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-[220px] text-slate-400 text-sm">
                ✅ Nenhum gargalo!
              </div>
            )}
          </div>

          {/* Ranking */}
          <div className="card p-5">
            <h3 className="text-sm font-semibold text-slate-700 mb-4 flex items-center gap-2">
              <Trophy className="w-4 h-4 text-yellow-500" /> Ranking de Colaboradores
            </h3>
            <div className="space-y-2">
              {ranking?.slice(0, 5).map((r, i) => (
                <div key={r.user_id} className="flex items-center gap-3">
                  <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
                    i === 0 ? 'bg-yellow-400 text-white' :
                    i === 1 ? 'bg-slate-300 text-white' :
                    i === 2 ? 'bg-amber-600 text-white' :
                    'bg-slate-100 text-slate-500'
                  }`}>{i + 1}</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-slate-800 truncate">{r.nome}</p>
                    <p className="text-xs text-slate-400">{r.tarefas_concluidas} tarefas</p>
                  </div>
                  <span className="text-sm font-bold text-primary-700">{r.total_pontos}pts</span>
                </div>
              ))}
              {!ranking?.length && <p className="text-sm text-slate-400 text-center py-6">Nenhum dado ainda</p>}
            </div>
          </div>
        </div>

        {/* SLA por Cliente */}
        {slaClientes?.length > 0 && (
          <div className="card">
            <div className="px-5 py-4 border-b border-slate-100">
              <h3 className="text-sm font-semibold text-slate-700">SLA por Cliente</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-100">
                    <th className="text-left px-5 py-3 text-xs font-medium text-slate-500 uppercase tracking-wide">Empresa</th>
                    <th className="text-center px-4 py-3 text-xs font-medium text-slate-500 uppercase tracking-wide">Total</th>
                    <th className="text-center px-4 py-3 text-xs font-medium text-slate-500 uppercase tracking-wide">Concluídas</th>
                    <th className="text-center px-4 py-3 text-xs font-medium text-slate-500 uppercase tracking-wide">Atrasadas</th>
                    <th className="text-center px-4 py-3 text-xs font-medium text-slate-500 uppercase tracking-wide">SLA</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {slaClientes.map((c) => {
                    const sla = c.total_tarefas > 0
                      ? Math.round((Number(c.concluidas) / Number(c.total_tarefas)) * 100)
                      : 0;
                    return (
                      <tr key={c.company_id} className="hover:bg-slate-50">
                        <td className="px-5 py-3 font-medium text-slate-800">{c.empresa}</td>
                        <td className="px-4 py-3 text-center text-slate-600">{c.total_tarefas}</td>
                        <td className="px-4 py-3 text-center text-green-600 font-medium">{c.concluidas}</td>
                        <td className="px-4 py-3 text-center text-red-600 font-medium">{c.atrasadas}</td>
                        <td className="px-4 py-3 text-center">
                          <span className={`font-semibold ${sla >= 80 ? 'text-green-600' : sla >= 50 ? 'text-orange-500' : 'text-red-600'}`}>
                            {sla}%
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </AppLayout>
  );
}

function ColaboradorDashboardView({ data, user }: { data: ColaboradorDashboard; user: any }) {
  if (!data) return null;
  const { resumo, posicaoRanking, proximasTarefas } = data;

  return (
    <AppLayout>
      <Topbar title={`Olá, ${user?.nome?.split(' ')[0]}! 👋`} subtitle="Suas tarefas de hoje" />
      <div className="p-6 space-y-6">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard label="Minhas Tarefas" value={resumo.minhasTarefas} icon={<CheckSquare className="w-5 h-5" />} color="blue" />
          <StatCard label="Concluídas" value={resumo.concluidas} icon={<TrendingUp className="w-5 h-5" />} color="green" />
          <StatCard label="Atrasadas" value={resumo.atrasadas} icon={<AlertTriangle className="w-5 h-5" />} color="red" />
          <StatCard label="Minha Pontuação" value={`${resumo.totalPontos}pts`} icon={<Trophy className="w-5 h-5" />} color="blue" sub={`#${posicaoRanking} no ranking`} />
        </div>

        <div className="card">
          <div className="px-5 py-4 border-b border-slate-100">
            <h3 className="text-sm font-semibold text-slate-700">Próximas Tarefas</h3>
          </div>
          {proximasTarefas?.length > 0 ? (
            <div className="divide-y divide-slate-50">
              {proximasTarefas.map((task) => (
                <div key={task.id} className="px-5 py-4 flex items-center gap-4">
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-slate-800 truncate">{task.title}</p>
                    <p className="text-xs text-slate-400 mt-0.5">{task.company?.nome || 'Sem empresa'}</p>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <PriorityBadge prioridade={task.prioridade} />
                    <StatusBadge status={task.status} />
                    <span className="text-xs text-slate-500 hidden sm:block">{formatDate(task.prazo)}</span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12 text-slate-400 text-sm">🎉 Nenhuma tarefa pendente!</div>
          )}
        </div>
      </div>
    </AppLayout>
  );
}
