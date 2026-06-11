# ⚽ Bolão Copa do Mundo 2026

Um aplicativo web moderno, responsivo e *mobile-first* para organizar bolões da Copa do Mundo FIFA 2026 com seus amigos. O projeto conta com palpites dinâmicos, ranking global automático, conquistas (badges) personalizadas e estatísticas de palpites.

---

## 🚀 Tecnologias Utilizadas

- **Frontend**: [Next.js](https://nextjs.org/) (App Router, React 19, Turbopack)
- **Estilização**: Tailwind CSS (v4) & Vanilla CSS
- **Banco de Dados & Autenticação**: [Supabase](https://supabase.com/) (PostgreSQL, Row Level Security - RLS)
- **Sessões**: Autenticação leve via JWT encriptados (utilizando a biblioteca [Jose](https://github.com/panva/jose))

---

## ✨ Funcionalidades Principais

- **Central de Jogos**: Visualização completa das partidas da Copa do Mundo organizadas por fase (Grupos e Mata-mata).
- **Palpites (Predictions)**: Interface interativa para dar palpites de placar, desfechos de mata-mata (tempo normal, prorrogação ou pênaltis) com bloqueio automático de palpites 6 horas antes de cada jogo.
- **Ranking Global**: Tabela classificatória de pontos atualizada em tempo real com cálculo automático.
- **Perfis Detalhados**: Estatísticas de precisão de palpites, gráficos por rodada e conquistas desbloqueáveis (badges) baseadas no desempenho do utilizador.
- **Painel Administrativo**: Área protegida para importar jogos da API oficial e atualizar placares manualmente ou via cron job.

---

## 🛠️ Configuração e Instalação

### 1. Clonar o repositório
```bash
git clone https://github.com/igormzs/bolao-copa2026.git
cd bolao-copa2026
```

### 2. Instalar dependências
```bash
npm install
```

### 3. Configurar Variáveis de Ambiente
Crie um arquivo `.env.local` na raiz do projeto e configure as seguintes chaves:

```env
# Configurações do Supabase (API & URL)
SUPABASE_URL=https://seu-projeto.supabase.co
SUPABASE_ANON_KEY=sua-chave-anonima
SUPABASE_SERVICE_ROLE_KEY=sua-chave-service-role

# Segredo de Encriptação JWT (mínimo 32 caracteres)
SESSION_SECRET=seu-segredo-de-sessao-jwt-super-seguro

# Código de Convite para novos cadastros
INVITE_CODE=Copa26Amigos

# Chave API opcional para sincronizar resultados (football-data.org)
FOOTBALL_DATA_API_KEY=sua-chave-da-api-football-data

# Segredo para proteger a rota de execução da Cron Job
CRON_SECRET=seu-segredo-token-da-cron
```

### 4. Configurar Banco de Dados (Supabase)
Execute os scripts SQL no editor do Supabase na seguinte ordem para configurar a estrutura das tabelas, as políticas de segurança (RLS) e as triggers:
1. `supabase-schema.sql` (estrutura inicial de tabelas, triggers e RLS)
2. Rodar os arquivos dentro da pasta `migrations/` em ordem sequencial (`001` a `005`).

### 5. Iniciar Servidor de Desenvolvimento
```bash
npm run dev
```
Acesse o aplicativo em **[http://localhost:3000](http://localhost:3000)**.

---

## 📦 Produção e Compilação

Para compilar o aplicativo para produção e validar tipos do TypeScript:
```bash
npm run build
```

Para rodar a versão de produção localmente:
```bash
npm run start
```
