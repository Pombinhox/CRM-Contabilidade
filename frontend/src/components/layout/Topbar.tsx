'use client';
import { Bell, Search } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { alertsApi } from '@/lib/api';
import { useAuth } from '@/hooks/useAuth';

interface TopbarProps {
  title: string;
  subtitle?: string;
}

export function Topbar({ title, subtitle }: TopbarProps) {
  const { user } = useAuth();
  const { data: alerts } = useQuery({
    queryKey: ['alerts-summary'],
    queryFn: alertsApi.getSummary,
    refetchInterval: 60_000,
  });

  const totalAlertas = (alerts?.atrasadas || 0) + (alerts?.vencendoHoje || 0);

  return (
    <header className="bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between">
      <div>
        <h1 className="text-lg font-semibold text-slate-900">{title}</h1>
        {subtitle && <p className="text-sm text-slate-500 mt-0.5">{subtitle}</p>}
      </div>

      <div className="flex items-center gap-3">
        {/* Alertas */}
        <button className="relative p-2 text-slate-500 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors">
          <Bell className="w-5 h-5" />
          {totalAlertas > 0 && (
            <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
              {totalAlertas > 9 ? '9+' : totalAlertas}
            </span>
          )}
        </button>
      </div>
    </header>
  );
}
