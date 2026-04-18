'use client';
import { useQuery } from '@tanstack/react-query';
import { scoresApi } from '@/lib/api';
import { AppLayout } from '@/components/layout/AppLayout';
import { Topbar } from '@/components/layout/Topbar';
import { PageLoader } from '@/components/ui/index';
import { useAuth } from '@/hooks/useAuth';
import { getInitials, pontosLabel, formatDate } from '@/lib/utils';
import { Trophy, Medal, Star, TrendingUp } from 'lucide-react';
import { RankingItem } from '@/types';

const MEDAL_ICONS = [
  { icon: Trophy, color: 'text-yellow-400', bg: 'bg-yellow-50', label: '1º' },
  { icon: Medal, color: 'text-slate-400', bg: 'bg-slate-50', label: '2º' },
  { icon: Medal, color: 'text-amber-600', bg: 'bg-amber-50', label: '3º' },
];

export default function ScoresPage() {
  const { user } = useAuth();

  const { data: ranking = [], isLoading: rankLoading } = useQuery({
    queryKey: ['ranking'],
    queryFn: scoresApi.getRanking,
  });

  const { data: myScore, isLoading: scoreLoading } = useQuery({
    queryKey: ['my-score'],
    queryFn: scoresApi.getMyScore,
  });

  const { data: history = [], isLoading: histLoading } = useQuery({
    queryKey: ['score-history'],
    queryFn: scoresApi.getMyHistory,
  });

  const myPosition = ranking.findIndex((r: RankingItem) => r.user_id === user?.id) + 1;

  const top3 = ranking.slice(0, 3);
  const rest = ranking.slice(3);

  return (
    <AppLayout>
      <Topbar title="Ranking" subtitle="Pontuação dos colaboradores" />
      <div className="p-6 space-y-6">

        {/* My Score Banner */}
        <div className="bg-gradient-to-r from-primary-700 to-primary-900 rounded-xl p-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-primary-200 text-sm font-medium">Sua pontuação</p>
              <p className="text-4xl font-bold mt-1">{myScore ?? 0} <span className="text-xl font-normal text-primary-300">pts</span></p>
              {myPosition > 0 && (
                <p className="text-primary-300 text-sm mt-1">#{myPosition} no ranking</p>
              )}
            </div>
            <div className="w-16 h-16 bg-white/10 rounded-full flex items-center justify-center">
              <Star className="w-8 h-8 text-yellow-300" />
            </div>
          </div>
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          {/* Podium top 3 */}
          {rankLoading ? <PageLoader /> : (
            <div className="card p-6">
              <h3 className="text-sm font-semibold text-slate-700 mb-5 flex items-center gap-2">
                <Trophy className="w-4 h-4 text-yellow-500" /> Top Colaboradores
              </h3>

              {top3.length > 0 && (
                <div className="flex items-end justify-center gap-4 mb-6">
                  {/* 2º lugar */}
                  {top3[1] && (
                    <div className="flex flex-col items-center">
                      <div className="w-12 h-12 bg-slate-200 rounded-full flex items-center justify-center mb-2">
                        <span className="font-bold text-slate-600 text-sm">{getInitials(top3[1].nome)}</span>
                      </div>
                      <div className="bg-slate-200 w-16 h-16 rounded-t-lg flex flex-col items-center justify-center">
                        <Medal className="w-5 h-5 text-slate-400" />
                        <span className="text-xs font-bold text-slate-500 mt-0.5">2º</span>
                      </div>
                      <p className="text-xs text-center text-slate-600 mt-1 truncate max-w-[72px]">{top3[1].nome.split(' ')[0]}</p>
                      <p className="text-xs font-bold text-slate-700">{top3[1].total_pontos}pts</p>
                    </div>
                  )}
                  {/* 1º lugar */}
                  {top3[0] && (
                    <div className="flex flex-col items-center">
                      <div className="w-14 h-14 bg-yellow-400 rounded-full flex items-center justify-center mb-2 shadow-lg">
                        <span className="font-bold text-white">{getInitials(top3[0].nome)}</span>
                      </div>
                      <div className="bg-yellow-400 w-16 h-24 rounded-t-lg flex flex-col items-center justify-center shadow">
                        <Trophy className="w-6 h-6 text-white" />
                        <span className="text-xs font-bold text-white mt-0.5">1º</span>
                      </div>
                      <p className="text-xs text-center font-medium text-slate-700 mt-1 truncate max-w-[72px]">{top3[0].nome.split(' ')[0]}</p>
                      <p className="text-xs font-bold text-yellow-600">{top3[0].total_pontos}pts</p>
                    </div>
                  )}
                  {/* 3º lugar */}
                  {top3[2] && (
                    <div className="flex flex-col items-center">
                      <div className="w-12 h-12 bg-amber-200 rounded-full flex items-center justify-center mb-2">
                        <span className="font-bold text-amber-700 text-sm">{getInitials(top3[2].nome)}</span>
                      </div>
                      <div className="bg-amber-200 w-16 h-10 rounded-t-lg flex flex-col items-center justify-center">
                        <Medal className="w-4 h-4 text-amber-600" />
                        <span className="text-xs font-bold text-amber-600">3º</span>
                      </div>
                      <p className="text-xs text-center text-slate-600 mt-1 truncate max-w-[72px]">{top3[2].nome.split(' ')[0]}</p>
                      <p className="text-xs font-bold text-amber-700">{top3[2].total_pontos}pts</p>
                    </div>
                  )}
                </div>
              )}

              {/* Rest of ranking */}
              <div className="space-y-2">
                {rest.map((r: RankingItem, i) => (
                  <div key={r.user_id} className={`flex items-center gap-3 p-2.5 rounded-lg ${r.user_id === user?.id ? 'bg-primary-50 border border-primary-100' : ''}`}>
                    <span className="w-6 text-center text-sm font-bold text-slate-400">#{i + 4}</span>
                    <div className="w-8 h-8 bg-slate-100 rounded-full flex items-center justify-center shrink-0">
                      <span className="text-xs font-bold text-slate-500">{getInitials(r.nome)}</span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-slate-800 truncate">{r.nome}</p>
                      <p className="text-xs text-slate-400">{r.tarefas_concluidas} tarefas concluídas</p>
                    </div>
                    <span className="text-sm font-bold text-primary-700 shrink-0">{r.total_pontos}pts</span>
                  </div>
                ))}
              </div>

              {ranking.length === 0 && (
                <p className="text-center text-slate-400 text-sm py-8">Nenhuma pontuação ainda. Conclua tarefas para aparecer!</p>
              )}
            </div>
          )}

          {/* Score History */}
          <div className="card p-6">
            <h3 className="text-sm font-semibold text-slate-700 mb-4 flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-primary-600" /> Meu Histórico
            </h3>
            {histLoading ? <PageLoader /> : (
              <div className="space-y-2 max-h-[400px] overflow-y-auto pr-1">
                {history.length === 0 ? (
                  <p className="text-center text-slate-400 text-sm py-8">Nenhuma pontuação ainda</p>
                ) : history.map((h: any) => (
                  <div key={h.id} className="flex items-center gap-3 py-2.5 border-b border-slate-50 last:border-0">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${h.pontos > 0 ? 'bg-green-50' : 'bg-red-50'}`}>
                      <span className={`text-sm font-bold ${h.pontos > 0 ? 'text-green-600' : 'text-red-500'}`}>
                        {h.pontos > 0 ? '+' : ''}{h.pontos}
                      </span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-slate-700 truncate">{h.task?.title || 'Tarefa'}</p>
                      <p className="text-xs text-slate-400">{pontosLabel(h.pontos)}</p>
                    </div>
                    <span className="text-xs text-slate-400 shrink-0">{formatDate(h.created_at)}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
