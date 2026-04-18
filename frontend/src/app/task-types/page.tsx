'use client';
import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { taskTypesApi } from '@/lib/api';
import { AppLayout } from '@/components/layout/AppLayout';
import { Topbar } from '@/components/layout/Topbar';
import { EmptyState, PageLoader } from '@/components/ui/index';
import { Modal } from '@/components/ui/Modal';
import { TaskType, Frequencia } from '@/types';
import { Plus, BookOpen, Pencil, Trash2, Calendar } from 'lucide-react';
import toast from 'react-hot-toast';

const FREQ_LABELS: Record<string, string> = {
  diaria: 'Diária', semanal: 'Semanal', quinzenal: 'Quinzenal',
  mensal: 'Mensal', trimestral: 'Trimestral', semestral: 'Semestral', anual: 'Anual',
};

export default function TaskTypesPage() {
  const qc = useQueryClient();
  const [modalOpen, setModalOpen] = useState(false);
  const [editType, setEditType] = useState<TaskType | null>(null);

  const { data: types = [], isLoading } = useQuery({
    queryKey: ['task-types'],
    queryFn: taskTypesApi.getAll,
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => taskTypesApi.delete(id),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['task-types'] }); toast.success('Obrigação removida'); },
  });

  const openCreate = () => { setEditType(null); setModalOpen(true); };
  const openEdit = (t: TaskType) => { setEditType(t); setModalOpen(true); };

  return (
    <AppLayout>
      <Topbar title="Obrigações" subtitle="Tipos de tarefas recorrentes" />
      <div className="p-6 space-y-5">
        <div className="flex justify-end">
          <button onClick={openCreate} className="btn-primary flex items-center gap-2 text-sm">
            <Plus className="w-4 h-4" /> Nova Obrigação
          </button>
        </div>

        {isLoading ? <PageLoader /> : (
          <div className="card overflow-hidden">
            {types.length === 0 ? (
              <EmptyState
                icon={<BookOpen className="w-7 h-7" />}
                title="Nenhuma obrigação cadastrada"
                action={<button onClick={openCreate} className="btn-primary text-sm">Nova Obrigação</button>}
              />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-slate-100 bg-slate-50">
                      <th className="text-left px-5 py-3 text-xs font-medium text-slate-500 uppercase tracking-wide">Obrigação</th>
                      <th className="text-left px-4 py-3 text-xs font-medium text-slate-500 uppercase tracking-wide">Setor</th>
                      <th className="text-center px-4 py-3 text-xs font-medium text-slate-500 uppercase tracking-wide">Frequência</th>
                      <th className="text-center px-4 py-3 text-xs font-medium text-slate-500 uppercase tracking-wide">Vencimento</th>
                      <th className="text-center px-4 py-3 text-xs font-medium text-slate-500 uppercase tracking-wide">Pontos Base</th>
                      <th className="px-4 py-3" />
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    {types.map((type: TaskType) => (
                      <tr key={type.id} className="hover:bg-slate-50">
                        <td className="px-5 py-3.5">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 bg-blue-50 rounded-lg flex items-center justify-center shrink-0">
                              <Calendar className="w-4 h-4 text-blue-600" />
                            </div>
                            <div>
                              <p className="font-medium text-slate-800">{type.nome}</p>
                              {type.descricao && <p className="text-xs text-slate-400 truncate max-w-[200px]">{type.descricao}</p>}
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3.5">
                          {type.setor ? (
                            <span className="badge bg-slate-100 text-slate-600">{type.setor}</span>
                          ) : <span className="text-slate-300">—</span>}
                        </td>
                        <td className="px-4 py-3.5 text-center">
                          <span className="badge bg-blue-50 text-blue-700">{FREQ_LABELS[type.frequencia]}</span>
                        </td>
                        <td className="px-4 py-3.5 text-center text-slate-600">
                          {type.dia_vencimento ? `Dia ${type.dia_vencimento}` : '—'}
                        </td>
                        <td className="px-4 py-3.5 text-center font-semibold text-primary-700">
                          {type.pontos_base}pts
                        </td>
                        <td className="px-4 py-3.5">
                          <div className="flex items-center gap-1 justify-end">
                            <button onClick={() => openEdit(type)} className="p-1.5 text-slate-400 hover:bg-slate-100 rounded-lg">
                              <Pencil className="w-4 h-4" />
                            </button>
                            {/* só remove se for do tenant (não padrão global) */}
                            <button
                              onClick={() => { if (confirm('Remover obrigação?')) deleteMutation.mutate(type.id); }}
                              className="p-1.5 text-red-400 hover:bg-red-50 rounded-lg"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>

      <TaskTypeModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        taskType={editType}
        onSaved={() => { qc.invalidateQueries({ queryKey: ['task-types'] }); setModalOpen(false); }}
      />
    </AppLayout>
  );
}

function TaskTypeModal({ open, onClose, taskType, onSaved }: {
  open: boolean; onClose: () => void; taskType: TaskType | null; onSaved: () => void;
}) {
  const [form, setForm] = useState({
    nome: taskType?.nome || '',
    setor: taskType?.setor || '',
    frequencia: taskType?.frequencia || Frequencia.MENSAL,
    dia_vencimento: taskType?.dia_vencimento?.toString() || '',
    descricao: taskType?.descricao || '',
    pontos_base: taskType?.pontos_base?.toString() || '5',
  });
  const [loading, setLoading] = useState(false);
  const set = (field: string, value: string) => setForm((f) => ({ ...f, [field]: value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.nome) return toast.error('Nome é obrigatório');
    setLoading(true);
    try {
      const payload = {
        ...form,
        dia_vencimento: form.dia_vencimento ? parseInt(form.dia_vencimento) : undefined,
        pontos_base: parseInt(form.pontos_base),
      };
      if (taskType) {
        await taskTypesApi.update(taskType.id, payload);
        toast.success('Obrigação atualizada!');
      } else {
        await taskTypesApi.create(payload);
        toast.success('Obrigação criada!');
      }
      onSaved();
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Erro ao salvar');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} title={taskType ? 'Editar Obrigação' : 'Nova Obrigação'}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="label">Nome *</label>
          <input className="input" value={form.nome} onChange={(e) => set('nome', e.target.value)} placeholder="Ex: PGDAS-D" />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="label">Setor</label>
            <select className="input" value={form.setor} onChange={(e) => set('setor', e.target.value)}>
              <option value="">Geral</option>
              {['fiscal', 'contabil', 'pessoal', 'societario', 'financeiro'].map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">Frequência</label>
            <select className="input" value={form.frequencia} onChange={(e) => set('frequencia', e.target.value)}>
              {Object.entries(FREQ_LABELS).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
            </select>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="label">Dia de Vencimento (1-31)</label>
            <input
              type="number" min="1" max="31"
              className="input"
              value={form.dia_vencimento}
              onChange={(e) => set('dia_vencimento', e.target.value)}
              placeholder="Ex: 20"
            />
          </div>
          <div>
            <label className="label">Pontos Base</label>
            <input type="number" min="1" className="input" value={form.pontos_base} onChange={(e) => set('pontos_base', e.target.value)} />
          </div>
        </div>
        <div>
          <label className="label">Descrição</label>
          <textarea className="input resize-none" rows={2} value={form.descricao} onChange={(e) => set('descricao', e.target.value)} />
        </div>
        <div className="flex gap-3 pt-2">
          <button type="button" onClick={onClose} className="btn-secondary flex-1">Cancelar</button>
          <button type="submit" disabled={loading} className="btn-primary flex-1">
            {loading ? 'Salvando...' : taskType ? 'Atualizar' : 'Criar'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
