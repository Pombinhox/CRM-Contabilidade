'use client';
import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { usersApi } from '@/lib/api';
import { AppLayout } from '@/components/layout/AppLayout';
import { Topbar } from '@/components/layout/Topbar';
import { EmptyState, PageLoader } from '@/components/ui/index';
import { Modal } from '@/components/ui/Modal';
import { User, UserRole, Setor } from '@/types';
import { getInitials } from '@/lib/utils';
import { Plus, Users, Pencil, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';

const ROLE_LABELS: Record<string, string> = {
  admin: 'Admin',
  colaborador: 'Colaborador',
  cliente: 'Cliente',
};

const ROLE_COLORS: Record<string, string> = {
  admin: 'bg-primary-100 text-primary-700',
  colaborador: 'bg-green-100 text-green-700',
  cliente: 'bg-slate-100 text-slate-600',
};

export default function UsersPage() {
  const qc = useQueryClient();
  const [modalOpen, setModalOpen] = useState(false);
  const [editUser, setEditUser] = useState<User | null>(null);

  const { data: users = [], isLoading } = useQuery({
    queryKey: ['users'],
    queryFn: usersApi.getAll,
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => usersApi.delete(id),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['users'] }); toast.success('Colaborador removido'); },
  });

  const openCreate = () => { setEditUser(null); setModalOpen(true); };
  const openEdit = (u: User) => { setEditUser(u); setModalOpen(true); };

  return (
    <AppLayout>
      <Topbar title="Colaboradores" subtitle={`${users.length} colaborador(es)`} />
      <div className="p-6 space-y-5">
        <div className="flex justify-end">
          <button onClick={openCreate} className="btn-primary flex items-center gap-2 text-sm">
            <Plus className="w-4 h-4" /> Novo Colaborador
          </button>
        </div>

        {isLoading ? <PageLoader /> : (
          <>
            {users.length === 0 ? (
              <div className="card">
                <EmptyState
                  icon={<Users className="w-7 h-7" />}
                  title="Nenhum colaborador cadastrado"
                  action={<button onClick={openCreate} className="btn-primary text-sm">Novo Colaborador</button>}
                />
              </div>
            ) : (
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {users.map((user: User) => (
                  <div key={user.id} className="card p-5 flex items-start gap-4">
                    <div className="w-11 h-11 rounded-full bg-primary-700 flex items-center justify-center shrink-0">
                      <span className="text-white font-bold text-sm">{getInitials(user.nome)}</span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-slate-800 truncate">{user.nome}</p>
                      <p className="text-sm text-slate-500 truncate">{user.email}</p>
                      <div className="flex items-center gap-2 mt-2">
                        <span className={`badge text-[11px] ${ROLE_COLORS[user.cargo]}`}>
                          {ROLE_LABELS[user.cargo]}
                        </span>
                        {user.setor && (
                          <span className="badge bg-slate-100 text-slate-500 text-[11px]">{user.setor}</span>
                        )}
                      </div>
                    </div>
                    <div className="flex flex-col gap-1 shrink-0">
                      <button onClick={() => openEdit(user)} className="p-1.5 text-slate-400 hover:bg-slate-100 rounded-lg">
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => { if (confirm('Remover colaborador?')) deleteMutation.mutate(user.id); }}
                        className="p-1.5 text-red-400 hover:bg-red-50 rounded-lg"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>

      <UserModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        user={editUser}
        onSaved={() => { qc.invalidateQueries({ queryKey: ['users'] }); setModalOpen(false); }}
      />
    </AppLayout>
  );
}

function UserModal({ open, onClose, user, onSaved }: {
  open: boolean; onClose: () => void; user: User | null; onSaved: () => void;
}) {
  const [form, setForm] = useState({
    nome: user?.nome || '',
    email: user?.email || '',
    senha: '',
    cargo: user?.cargo || UserRole.COLABORADOR,
    setor: user?.setor || '',
  });
  const [loading, setLoading] = useState(false);
  const set = (field: string, value: string) => setForm((f) => ({ ...f, [field]: value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.nome || !form.email) return toast.error('Nome e email são obrigatórios');
    if (!user && !form.senha) return toast.error('Senha obrigatória para novo colaborador');
    setLoading(true);
    try {
      const payload: any = { nome: form.nome, email: form.email, cargo: form.cargo, setor: form.setor || null };
      if (form.senha) payload.senha = form.senha;
      if (user) {
        await usersApi.update(user.id, payload);
        toast.success('Colaborador atualizado!');
      } else {
        await usersApi.create(payload);
        toast.success('Colaborador criado!');
      }
      onSaved();
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Erro ao salvar');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} title={user ? 'Editar Colaborador' : 'Novo Colaborador'}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="label">Nome *</label>
          <input className="input" value={form.nome} onChange={(e) => set('nome', e.target.value)} placeholder="Nome completo" />
        </div>
        <div>
          <label className="label">E-mail *</label>
          <input type="email" className="input" value={form.email} onChange={(e) => set('email', e.target.value)} placeholder="email@escritorio.com" />
        </div>
        <div>
          <label className="label">{user ? 'Nova senha (deixe em branco para manter)' : 'Senha *'}</label>
          <input type="password" className="input" value={form.senha} onChange={(e) => set('senha', e.target.value)} placeholder="••••••••" />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="label">Cargo</label>
            <select className="input" value={form.cargo} onChange={(e) => set('cargo', e.target.value)}>
              <option value={UserRole.COLABORADOR}>Colaborador</option>
              <option value={UserRole.ADMIN}>Admin</option>
            </select>
          </div>
          <div>
            <label className="label">Setor</label>
            <select className="input" value={form.setor} onChange={(e) => set('setor', e.target.value)}>
              <option value="">Sem setor</option>
              {Object.values(Setor).map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
        </div>
        <div className="flex gap-3 pt-2">
          <button type="button" onClick={onClose} className="btn-secondary flex-1">Cancelar</button>
          <button type="submit" disabled={loading} className="btn-primary flex-1">
            {loading ? 'Salvando...' : user ? 'Atualizar' : 'Criar'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
