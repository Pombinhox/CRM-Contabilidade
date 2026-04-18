# 🚀 Dica Gestor — ERP de Execução Contábil

Plataforma **multi-tenant** para gestão de tarefas contábeis com controle de prazos, pontuação de equipe e dashboard analítico.

---

## 🧱 Stack

| Camada | Tecnologia |
|--------|------------|
| **Backend** | Node.js + NestJS |
| **Frontend** | React + Next.js 14 |
| **Banco de dados** | MySQL |
| **Infraestrutura** | Vercel (frontend) + Railway/Render (backend) |

---

## 📁 Estrutura do Projeto

```
dica-gestor/
├── backend/          # API NestJS
│   └── src/
│       ├── auth/         # JWT, Guards, RBAC
│       ├── tenants/      # Multi-tenant
│       ├── users/        # Colaboradores
│       ├── companies/    # Clientes/Empresas
│       ├── tasks/        # Núcleo — tarefas + CRON
│       ├── task-types/   # Obrigações padrão
│       ├── scores/       # Gamificação
│       ├── dashboard/    # Analytics
│       └── alerts/       # E-mail + CRON alertas
└── frontend/         # App Next.js
    └── src/
        ├── app/          # Páginas (App Router)
        ├── components/   # UI + Layout
        ├── hooks/        # useAuth
        ├── lib/          # API client, utils
        └── types/        # TypeScript types
```

---

## ⚙️ Setup Local

### 1. Banco de dados MySQL

```sql
CREATE DATABASE dica_gestor CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

### 2. Backend

```bash
cd backend

# Instalar dependências
npm install

# Configurar variáveis de ambiente
cp .env.example .env
# Edite o .env com suas credenciais

# Rodar em desenvolvimento (auto-sync DB)
npm run start:dev

# API disponível em: http://localhost:3001
# Swagger docs: http://localhost:3001/api/docs
```

### 3. Frontend

```bash
cd frontend

# Instalar dependências
npm install

# Configurar variáveis de ambiente
cp .env.example .env.local
# Edite NEXT_PUBLIC_API_URL se necessário

# Rodar em desenvolvimento
npm run dev

# App disponível em: http://localhost:3000
```

---

## 🌐 Deploy — Vercel (Frontend)

```bash
# Na raiz do frontend
vercel

# Variáveis de ambiente no painel Vercel:
# NEXT_PUBLIC_API_URL=https://sua-api.railway.app/api
```

## 🚂 Deploy — Backend (Railway ou Render)

```bash
# No Railway:
# 1. Conecte o repositório
# 2. Configure as variáveis de ambiente
# 3. O Railway detecta NestJS automaticamente

# Ou Render:
# Build command: npm install && npm run build
# Start command: npm run start:prod
```

---

## 🔑 Variáveis de Ambiente (Backend)

```env
DB_HOST=localhost
DB_PORT=3306
DB_USERNAME=root
DB_PASSWORD=senha
DB_DATABASE=dica_gestor

JWT_SECRET=chave_super_secreta
JWT_EXPIRES_IN=7d

MAIL_HOST=smtp.gmail.com
MAIL_PORT=587
MAIL_USER=seu@gmail.com
MAIL_PASS=app_password

PORT=3001
NODE_ENV=production
FRONTEND_URL=https://seu-dominio.vercel.app
```

---

## 🧩 Módulos do Sistema

### Motor de Regras (Tasks)
```
SE hoje > prazo         → status = ATRASADO
SE faltam <= 2 dias     → status = ATENÇÃO  
SE concluído            → status = CONCLUÍDO
```

### Motor de Pontuação (Scores)
```
Concluído antes do prazo → +10 pts
Concluído no prazo       → +5 pts
Até 2 dias de atraso     → +2 pts
Muito atrasado           → -5 pts
```

### CRON Jobs (Agendamentos)
```
06:00 diário  → Atualiza status de todas as tarefas
07:00 dia 1   → Gera tarefas recorrentes do mês
08:00 diário  → Envia alertas por e-mail
```

---

## 🔐 Perfis de Acesso (RBAC)

| Perfil | Acesso |
|--------|--------|
| **Admin** | Tudo (dashboard completo, todas as tarefas, colaboradores, empresas) |
| **Colaborador** | Apenas suas tarefas e pontuação |
| **Cliente** | Futuro — suas demandas |

---

## 📋 Endpoints da API

| Método | Rota | Descrição |
|--------|------|-----------|
| POST | `/api/auth/login` | Login |
| POST | `/api/auth/register` | Registro de escritório |
| GET | `/api/tasks` | Listar tarefas |
| POST | `/api/tasks` | Criar tarefa |
| PATCH | `/api/tasks/:id/conclude` | Concluir tarefa |
| GET | `/api/dashboard` | Dashboard (admin/colaborador) |
| GET | `/api/scores/ranking` | Ranking de pontuação |
| GET | `/api/companies` | Listar empresas |
| GET | `/api/alerts/summary` | Resumo de alertas |

Documentação completa: `http://localhost:3001/api/docs` (Swagger)

---

## 🗺️ Roadmap

- **Fase 1 (MVP)** ✅ — CRUD de tarefas, empresas, colaboradores, dashboard básico
- **Fase 2** ✅ — Pontuação/gamificação, recorrência automática, alertas por e-mail
- **Fase 3** — Integração ONVIO, Omie, Domínio Sistemas
- **Fase 4** — IA para previsão de atraso, score de risco, precificação automática
