'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard, CheckSquare, Building2, Users,
  Trophy, Bell, Settings, LogOut, ChevronRight,
  BookOpen, Menu, X,
} from 'lucide-react';
import { useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { cn, getInitials } from '@/lib/utils';
import { UserRole } from '@/types';

const navItems = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, roles: [UserRole.ADMIN, UserRole.COLABORADOR] },
  { href: '/tasks', label: 'Tarefas', icon: CheckSquare, roles: [UserRole.ADMIN, UserRole.COLABORADOR] },
  { href: '/companies', label: 'Empresas', icon: Building2, roles: [UserRole.ADMIN] },
  { href: '/users', label: 'Colaboradores', icon: Users, roles: [UserRole.ADMIN] },
  { href: '/scores', label: 'Ranking', icon: Trophy, roles: [UserRole.ADMIN, UserRole.COLABORADOR] },
  { href: '/task-types', label: 'Obrigações', icon: BookOpen, roles: [UserRole.ADMIN] },
];

export function Sidebar() {
  const pathname = usePathname();
  const { user, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  const filtered = navItems.filter((item) => item.roles.includes(user?.cargo as UserRole));

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className="px-6 py-5 border-b border-slate-100">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-primary-700 rounded-lg flex items-center justify-center">
            <CheckSquare className="w-4 h-4 text-white" />
          </div>
          <div>
            <p className="font-bold text-slate-900 text-sm leading-tight">Dica Gestor</p>
            <p className="text-[10px] text-slate-400 uppercase tracking-wide">ERP Contábil</p>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
        {filtered.map((item) => {
          const active = pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className={cn(
                'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all group',
                active
                  ? 'bg-primary-700 text-white shadow-sm'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900',
              )}
            >
              <item.icon className={cn('w-4 h-4 shrink-0', active ? 'text-white' : 'text-slate-400 group-hover:text-slate-600')} />
              {item.label}
              {active && <ChevronRight className="w-3.5 h-3.5 ml-auto text-white/70" />}
            </Link>
          );
        })}
      </nav>

      {/* User */}
      <div className="px-3 py-4 border-t border-slate-100 space-y-0.5">
        <Link
          href="/settings"
          className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-slate-600 hover:bg-slate-100 transition-colors"
        >
          <Settings className="w-4 h-4 text-slate-400" />
          Configurações
        </Link>
        <button
          onClick={logout}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-red-600 hover:bg-red-50 transition-colors"
        >
          <LogOut className="w-4 h-4" />
          Sair
        </button>
        <div className="mt-3 px-3 py-3 bg-slate-50 rounded-lg flex items-center gap-3">
          <div className="w-8 h-8 bg-primary-700 rounded-full flex items-center justify-center shrink-0">
            <span className="text-white text-xs font-bold">{getInitials(user?.nome || 'U')}</span>
          </div>
          <div className="min-w-0">
            <p className="text-xs font-semibold text-slate-800 truncate">{user?.nome}</p>
            <p className="text-[10px] text-slate-400 truncate">{user?.cargo}</p>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile toggle */}
      <button
        onClick={() => setMobileOpen(true)}
        className="lg:hidden fixed top-4 left-4 z-50 p-2 bg-white rounded-lg border border-slate-200 shadow-sm"
      >
        <Menu className="w-5 h-5 text-slate-600" />
      </button>

      {/* Mobile overlay */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-40 bg-black/40" onClick={() => setMobileOpen(false)} />
      )}

      {/* Mobile sidebar */}
      <div className={cn(
        'lg:hidden fixed inset-y-0 left-0 z-50 w-64 bg-white border-r border-slate-200 transform transition-transform',
        mobileOpen ? 'translate-x-0' : '-translate-x-full',
      )}>
        <button onClick={() => setMobileOpen(false)} className="absolute top-4 right-4 p-1">
          <X className="w-5 h-5 text-slate-400" />
        </button>
        <SidebarContent />
      </div>

      {/* Desktop sidebar */}
      <aside className="hidden lg:flex flex-col w-60 shrink-0 bg-white border-r border-slate-200 h-screen sticky top-0">
        <SidebarContent />
      </aside>
    </>
  );
}
