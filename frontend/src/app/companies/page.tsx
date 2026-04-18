'use client';
import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { companiesApi } from '@/lib/api';
import { AppLayout } from '@/components/layout/AppLayout';
import { Topbar } from '@/components/layout/Topbar';
import { EmptyState, PageLoader } from '@/components/ui/index';
import { Modal } from '@/components/ui/Modal';
import { Company } from '@/types';
import { formatDate, formatCNPJ } from '@/lib/utils';
import { Plus, Building2, Pencil, Trash2, Search } from 'lucide-react';
import toast from 'react-hot-toast';

export default function CompaniesPage() {
  const qc = useQueryClient();
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editCompany, setEditCompany] = useState<Company | null>(null);

  const { data: companies = [], isLoading } = useQuery({
    queryKey: ['companies', search],
    queryFn: () => companiesApi.getAll(search),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => companiesApi.delete(id),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['companies'] }); toast.success('Empresa removida'); },
  });

  const openCreate = () => { setEditCompany(null); setModalOpen(true); };
  const openEdit = (c: Company) => { setEditCompany(c); setModalOpen(true); };

  return (
    <AppLayout>
      <Topbar title="Empresas" subtitle={`${companies.length} empresa(s) cadastrada(s)`} />
      <div className="p-6 space-y-5">
        <div className="flex items-center gap-3">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              className="input pl-9"
              placeholder="Buscar empresa..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <button onClick={openCreate} className="btn-primary flex items-center gap-2 text-sm">
            <Plus className="w-4 h-4" /> Nova Empresa
          </button>
        </div>

        {isLoading ? <PageLoader /> : (
          <div className="card overflow-hidden">
            {companies.length === 0 ? (
              <EmptyState
                icon={<Building2 className="w-7 h-7" />}
                title="Nenhuma empresa cadastrada"
                description="Cadastre seus clientes para começar"
                action={<button onClick={openCreate} className="btn-primary text-sm">Nova Empresa</button>}
              />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-slate-100 bg-slate-50">
                      <th className="text-left px-5 py-3 text-xs font-medium text-slate-500 uppercase tracking-wide">Empresa</th>
                      <th className="text-left px-4 py-3 text-xs font-medium text-slate-500 uppercase tracking-wide hidden md:table-cell">CNPJ</th>
                      <th className="text-left px-4 py-3 text-xs font-medium text-slate-500 uppercase tracking-wide hidden lg:table-cell">Responsável</th>
                      <th className="text-left px-4 py-3 text-xs font-medium text-slate-500 uppercase tracking-wide hidden lg:table-cell">E-mail</th>
                      <th className="text-left px-4 py-3 text-xs font-medium text-slate-500 uppercase tracking-wide hidden xl:table-cell">Cadastro</th>
                      <th className="px-4 py-3" />
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    {companies.map((company: Company) => (
                      <tr key={company.id} className="hover:bg-slate-50 transition-colors">
                        <td className="px-5 py-3.5">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 bg-primary-100 rounded-lg flex items-center justify-center shrink-0">
                              <Building2 className="w-4 h-4 text-primary-700" />
                            </div>
                            <p className="font-medium text-slate-800">{company.nome}</p>
                          </div>
                        </td>
                        <td className="px-4 py-3.5 text-slate-500 font-mono text-xs hidden md:table-cell">
                          {company.cnpj ? formatCNPJ(company.cnpj) : '—'}
                        </td>
                        <td className="px-4 py-3.5 text-slate-600 hidden lg:table-cell">{company.responsavel || '—'}</td>
                        <td className="px-4 py-3.5 text-slate-600 hidden lg:table-cell">{company.email || '—'}</td>
                        <td className="px-4 py-3.5 text-slate-400 text-xs hidden xl:table-cell">{formatDate(company.created_at)}</td>
                        <td className="px-4 py-3.5">
                          <div className="flex items-center gap-1 justify-end">
                            <button onClick={() => openEdit(company)} className="p-1.5 text-slate-400 hover:bg-slate-100 rounded-lg">
                              <Pencil className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => { if (confirm('Remover empresa?')) deleteMutation.mutate(company.id); }}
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

      <CompanyModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        company={editCompany}
        onSaved={() => { qc.invalidateQueries({ queryKey: ['companies'] }); setModalOpen(false); }}
      />
    </AppLayout>
  );
}

function CompanyModal({ open, onClose, company, onSaved }: {
  open: boolean; onClose: () => void; company: Company | null; onSaved: () => void;
}) {
  const [form, setForm] = useState({
    nome: company?.nome || '',
    cnpj: company?.cnpj || '',
    responsavel: company?.responsavel || '',
    email: company?.email || '',
    telefone: company?.telefone || '',
    observacoes: company?.observacoes || '',
  });
  const [loading, setLoading] = useState(false);
  const set = (field: string, value: string) => setForm((f) => ({ ...f, [field]: value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.nome) return toast.error('Nome é obrigatório');
    setLoading(true);
    try {
      if (company) {
        await companiesApi.update(company.id, form);
        toast.success('Empresa atualizada!');
      } else {
        await companiesApi.create(form);
        toast.success('Empresa cadastrada!');
      }
      onSaved();
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Erro ao salvar');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} title={company ? 'Editar Empresa' : 'Nova Empresa'}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="label">Nome *</label>
          <input className="input" value={form.nome} onChange={(e) => set('nome', e.target.value)} placeholder="Razão social" />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="label">CNPJ</label>
            <input className="input" value={form.cnpj} onChange={(e) => set('cnpj', e.target.value)} placeholder="00.000.000/0000-00" />
          </div>
          <div>
            <label className="label">Telefone</label>
            <input className="input" value={form.telefone} onChange={(e) => set('telefone', e.target.value)} placeholder="(00) 00000-0000" />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="label">Responsável</label>
            <input className="input" value={form.responsavel} onChange={(e) => set('responsavel', e.target.value)} placeholder="Nome do contato" />
          </div>
          <div>
            <label className="label">E-mail</label>
            <input type="email" className="input" value={form.email} onChange={(e) => set('email', e.target.value)} placeholder="contato@empresa.com" />
          </div>
        </div>
        <div>
          <label className="label">Observações</label>
          <textarea className="input resize-none" rows={2} value={form.observacoes} onChange={(e) => set('observacoes', e.target.value)} />
        </div>
        <div className="flex gap-3 pt-2">
          <button type="button" onClick={onClose} className="btn-secondary flex-1">Cancelar</button>
          <button type="submit" disabled={loading} className="btn-primary flex-1">
            {loading ? 'Salvando...' : company ? 'Atualizar' : 'Cadastrar'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
