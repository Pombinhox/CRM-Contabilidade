'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { authApi } from '@/lib/api';
import { useAuth } from '@/hooks/useAuth';
import { CheckSquare } from 'lucide-react';
import toast from 'react-hot-toast';
import Cookies from 'js-cookie';

export default function RegisterPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    nome: '',
    email: '',
    senha: '',
    escritorioNome: '',
    escritorioSlug: '',
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));

    // Auto-slug do nome do escritório
    if (name === 'escritorioNome') {
      setForm((f) => ({
        ...f,
        escritorioSlug: value.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, ''),
      }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (Object.values(form).some((v) => !v)) return toast.error('Preencha todos os campos');
    setLoading(true);
    try {
      const data = await authApi.register(form);
      Cookies.set('dg_token', data.access_token, { expires: 7 });
      Cookies.set('dg_user', JSON.stringify(data.user), { expires: 7 });
      toast.success('Escritório criado com sucesso!');
      router.push('/dashboard');
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Erro ao criar escritório');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-primary-900 to-slate-900 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="w-14 h-14 bg-primary-600 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg">
            <CheckSquare className="w-7 h-7 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-white">Dica Gestor</h1>
          <p className="text-slate-400 text-sm mt-1">Crie seu escritório agora</p>
        </div>

        <div className="bg-white rounded-2xl shadow-2xl p-8">
          <h2 className="text-xl font-semibold text-slate-900 mb-6">Novo escritório</h2>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="col-span-2">
                <label className="label">Nome do escritório</label>
                <input
                  name="escritorioNome"
                  className="input"
                  placeholder="Contábil Silva & Associados"
                  value={form.escritorioNome}
                  onChange={handleChange}
                />
              </div>
              <div className="col-span-2">
                <label className="label">Slug (URL)</label>
                <div className="flex items-center gap-2">
                  <span className="text-sm text-slate-400 whitespace-nowrap">gestor.app/</span>
                  <input
                    name="escritorioSlug"
                    className="input"
                    placeholder="contabil-silva"
                    value={form.escritorioSlug}
                    onChange={handleChange}
                  />
                </div>
              </div>
            </div>

            <hr className="border-slate-100" />

            <div>
              <label className="label">Seu nome</label>
              <input
                name="nome"
                className="input"
                placeholder="João Silva"
                value={form.nome}
                onChange={handleChange}
              />
            </div>
            <div>
              <label className="label">E-mail</label>
              <input
                type="email"
                name="email"
                className="input"
                placeholder="joao@escritorio.com.br"
                value={form.email}
                onChange={handleChange}
              />
            </div>
            <div>
              <label className="label">Senha</label>
              <input
                type="password"
                name="senha"
                className="input"
                placeholder="••••••••"
                value={form.senha}
                onChange={handleChange}
              />
            </div>

            <button type="submit" disabled={loading} className="btn-primary w-full py-2.5 text-sm mt-2">
              {loading ? 'Criando...' : 'Criar escritório'}
            </button>
          </form>

          <p className="text-center text-sm text-slate-500 mt-6">
            Já tem conta?{' '}
            <Link href="/auth/login" className="text-primary-700 font-medium hover:underline">
              Entrar
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
