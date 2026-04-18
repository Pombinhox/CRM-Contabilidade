'use client';
import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { tasksApi, companiesApi, usersApi, taskTypesApi } from '@/lib/api';
import { AppLayout } from '@/components/layout/AppLayout';
import { Topbar } from '@/components/layout/Topbar';
import { StatusBadge, PriorityBadge, EmptyState, PageLoader } from '@/components/ui/index';
import { Modal } from '@/components/ui/Modal';
import { useAuth } from '@/hooks/useAuth';
import { Task, TaskStatus, TaskPriority } from '@/types';
import { formatDate } from '@/lib/utils';
import { Plus, CheckCircle2, Filter, ChevronDown, MoreVertical, Pencil, Trash2, CheckSquare } from 'lucide-react';
import toast from 'react-hot-toast';

const STATUS_OPTIONS = Object.values(TaskStatus);
const PRIORITY_OPTIONS = Object.values(TaskPriority);

export default function TasksPage() {
  const { isAdmin } = useAuth();
  const qc = useQueryClient();
  const [filterStatus, setFilterStatus] = useState('');
  const [filterSetor, setFilterSetor] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editTask, setEditTask] = useState<Task | null>(null);

  const { data: tasks = [], isLoading } = useQuery({
    queryKey: ['tasks', filterStatus, filterSetor],
    queryFn: () => tasksApi.getAll({
      ...(filterStatus && { status: filterStatus }),
      ...(filterSetor && { setor: filterSetor }),
    }),
  });

  const concludeMutation = useMutation({
    mutationFn: (id: string) => tasksApi.conclude(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['tasks'] });
      qc.invalidateQueries({ queryKey: ['dashboard'] });
      toast.success('Tarefa concluída! 🎉');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => tasksApi.delete(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['tasks'] });
      toast.success('Tarefa removida');
    },
  });

  const openCreate = () => { setEditTask(null); setModalOpen(true); };
  const openEdit = (task: Task) => { setEditTask(task); setModalOpen(true); };

  return (
    <AppLayout>
      <Topbar title="Tarefas" subtitle={`${tasks.length} tarefa(s) encontrada(s)`} />
      <div className="p-6 space-y-5">

        {/* Filters + Actions */}
        <div className="flex flex-wrap items-center gap-3">
          <select className="input w-auto text-sm" value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}>
            <option value="">Todos os status</option>
            {STATUS_OPTIONS.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
          <select className="input w-auto text-sm" value={filterSetor} onChange={(e) => setFilterSetor(e.target.value)}>
            <option value="">Todos os setores</option>
            {['fiscal', 'contabil', 'pessoal', 'societario', 'financeiro'].map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
          {(filterStatus || filterSetor) && (
            <button onClick={() => { setFilterStatus(''); setFilterSetor(''); }} className="text-sm text-primary-700 hover:underline">
              Limpar filtros
            </button>
          )}
          <button onClick={openCreate} className="btn-primary ml-auto flex items-center gap-2 text-sm">
            <Plus className="w-4 h-4" /> Nova Tarefa
          </button>
        </div>

        {/* Table */}
        {isLoading ? <PageLoader /> : (
          <div className="card overflow-hidden">
            {tasks.length === 0 ? (
              <EmptyState
                icon={<CheckSquare className="w-7 h-7" />}
                title="Nenhuma tarefa encontrada"
                description="Crie sua primeira tarefa para começar"
                action={<button onClick={openCreate} className="btn-primary text-sm">Nova Tarefa</button>}
              />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-slate-100 bg-slate-50">
                      <th className="text-left px-5 py-3 text-xs font-medium text-slate-500 uppercase tracking-wide">Tarefa</th>
                      <th className="text-left px-4 py-3 text-xs font-medium text-slate-500 uppercase tracking-wide">Empresa</th>
                      <th className="text-left px-4 py-3 text-xs font-medium text-slate-500 uppercase tracking-wide hidden md:table-cell">Responsável</th>
                      <th className="text-center px-4 py-3 text-xs font-medium text-slate-500 uppercase tracking-wide">Prazo</th>
                      <th className="text-center px-4 py-3 text-xs font-medium text-slate-500 uppercase tracking-wide">Prioridade</th>
                      <th className="text-center px-4 py-3 text-xs font-medium text-slate-500 uppercase tracking-wide">Status</th>
                      <th className="px-4 py-3" />
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    {tasks.map((task: Task) => (
                      <tr key={task.id} className="hover:bg-slate-50 transition-colors">
                        <td className="px-5 py-3.5">
                          <div>
                            <p className="font-medium text-slate-800 truncate max-w-[200px]">{task.title}</p>
                            {task.setor && <p className="text-xs text-slate-400 mt-0.5">{task.setor}</p>}
                          </div>
                        </td>
                        <td className="px-4 py-3.5 text-slate-600 truncate max-w-[140px]">
                          {task.company?.nome || <span className="text-slate-300">—</span>}
                        </td>
                        <td className="px-4 py-3.5 text-slate-600 hidden md:table-cell truncate max-w-[120px]">
                          {task.user?.nome || <span className="text-slate-300">—</span>}
                        </td>
                        <td className="px-4 py-3.5 text-center">
                          <span className={`text-sm ${task.status === TaskStatus.ATRASADO ? 'text-red-600 font-semibold' : 'text-slate-600'}`}>
                            {formatDate(task.prazo)}
                          </span>
                        </td>
                        <td className="px-4 py-3.5 text-center">
                          <PriorityBadge prioridade={task.prioridade} />
                        </td>
                        <td className="px-4 py-3.5 text-center">
                          <StatusBadge status={task.status} />
                        </td>
                        <td className="px-4 py-3.5">
                          <div className="flex items-center gap-1 justify-end">
                            {task.status !== TaskStatus.CONCLUIDO && task.status !== TaskStatus.CANCELADO && (
                              <button
                                onClick={() => concludeMutation.mutate(task.id)}
                                title="Concluir"
                                className="p-1.5 text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                              >
                                <CheckCircle2 className="w-4 h-4" />
                              </button>
                            )}
                            <button
                              onClick={() => openEdit(task)}
                              title="Editar"
                              className="p-1.5 text-slate-400 hover:bg-slate-100 rounded-lg transition-colors"
                            >
                              <Pencil className="w-4 h-4" />
                            </button>
                            {isAdmin && (
                              <button
                                onClick={() => {
                                  if (confirm('Remover esta tarefa?')) deleteMutation.mutate(task.id);
                                }}
                                title="Remover"
                                className="p-1.5 text-red-400 hover:bg-red-50 rounded-lg transition-colors"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            )}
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

      <TaskModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        task={editTask}
        onSaved={() => {
          qc.invalidateQueries({ queryKey: ['tasks'] });
          setModalOpen(false);
        }}
      />
    </AppLayout>
  );
}

// ============================================================
// TASK MODAL
// ============================================================
function TaskModal({ open, onClose, task, onSaved }: {
  open: boolean; onClose: () => void; task: Task | null; onSaved: () => void;
}) {
  const { data: companies = [] } = useQuery({ queryKey: ['companies'], queryFn: () => companiesApi.getAll() });
  const { data: users = [] } = useQuery({ queryKey: ['users'], queryFn: usersApi.getAll });
  const { data: taskTypes = [] } = useQuery({ queryKey: ['task-types'], queryFn: taskTypesApi.getAll });

  const [form, setForm] = useState({
    title: task?.title || '',
    descricao: task?.descricao || '',
    prioridade: task?.prioridade || TaskPriority.MEDIA,
    setor: task?.setor || '',
    prazo: task?.prazo?.split('T')[0] || '',
    company_id: task?.company_id || '',
    user_id: task?.user_id || '',
    task_type_id: task?.task_type_id || '',
    recorrente: task?.recorrente || false,
  });

  const [loading, setLoading] = useState(false);

  // Sync form when task changes
  useState(() => {
    setForm({
      title: task?.title || '',
      descricao: task?.descricao || '',
      prioridade: task?.prioridade || TaskPriority.MEDIA,
      setor: task?.setor || '',
      prazo: task?.prazo?.split('T')[0] || '',
      company_id: task?.company_id || '',
      user_id: task?.user_id || '',
      task_type_id: task?.task_type_id || '',
      recorrente: task?.recorrente || false,
    });
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title || !form.prazo) return toast.error('Título e prazo são obrigatórios');
    setLoading(true);
    try {
      if (task) {
        await tasksApi.update(task.id, form);
        toast.success('Tarefa atualizada!');
      } else {
        await tasksApi.create(form);
        toast.success('Tarefa criada!');
      }
      onSaved();
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Erro ao salvar tarefa');
    } finally {
      setLoading(false);
    }
  };

  const set = (field: string, value: any) => setForm((f) => ({ ...f, [field]: value }));

  return (
    <Modal open={open} onClose={onClose} title={task ? 'Editar Tarefa' : 'Nova Tarefa'} size="lg">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="label">Título *</label>
          <input className="input" value={form.title} onChange={(e) => set('title', e.target.value)} placeholder="Ex: Apurar PGDAS do mês" />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="label">Tipo de Obrigação</label>
            <select className="input" value={form.task_type_id} onChange={(e) => set('task_type_id', e.target.value)}>
              <option value="">Selecione...</option>
              {taskTypes.map((t: any) => <option key={t.id} value={t.id}>{t.nome}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Setor</label>
            <select className="input" value={form.setor} onChange={(e) => set('setor', e.target.value)}>
              <option value="">Selecione...</option>
              {['fiscal', 'contabil', 'pessoal', 'societario', 'financeiro'].map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="label">Empresa</label>
            <select className="input" value={form.company_id} onChange={(e) => set('company_id', e.target.value)}>
              <option value="">Sem empresa</option>
              {companies.map((c: any) => <option key={c.id} value={c.id}>{c.nome}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Responsável</label>
            <select className="input" value={form.user_id} onChange={(e) => set('user_id', e.target.value)}>
              <option value="">Sem responsável</option>
              {users.map((u: any) => <option key={u.id} value={u.id}>{u.nome}</option>)}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="label">Prazo *</label>
            <input type="date" className="input" value={form.prazo} onChange={(e) => set('prazo', e.target.value)} />
          </div>
          <div>
            <label className="label">Prioridade</label>
            <select className="input" value={form.prioridade} onChange={(e) => set('prioridade', e.target.value)}>
              {PRIORITY_OPTIONS.map((p) => <option key={p} value={p}>{p}</option>)}
            </select>
          </div>
        </div>

        <div>
          <label className="label">Descrição</label>
          <textarea
            className="input resize-none"
            rows={3}
            value={form.descricao}
            onChange={(e) => set('descricao', e.target.value)}
            placeholder="Detalhes da tarefa..."
          />
        </div>

        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={form.recorrente}
            onChange={(e) => set('recorrente', e.target.checked)}
            className="w-4 h-4 rounded border-slate-300"
          />
          <span className="text-sm text-slate-700">Tarefa recorrente</span>
        </label>

        <div className="flex gap-3 pt-2">
          <button type="button" onClick={onClose} className="btn-secondary flex-1">Cancelar</button>
          <button type="submit" disabled={loading} className="btn-primary flex-1">
            {loading ? 'Salvando...' : task ? 'Atualizar' : 'Criar Tarefa'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
