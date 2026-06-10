# Migrações — Bolão Copa 2026

## Regras

1. **Nunca re-executar o schema.sql completo** em produção — ele existe apenas como referência.
2. Para qualquer mudança futura, criar um novo ficheiro numerado aqui.
3. Nunca modificar ficheiros de migração já executados.
4. Executar no SQL Editor do Supabase: https://app.supabase.com → SQL Editor.

## Histórico

| Ficheiro | Descrição | Executado |
|---|---|---|
| `001_initial_schema.sql` | Schema inicial: profiles, matches, predictions, leaderboard_cache | ✅ Jun 2026 |
| `002_rls_update_cutoff.sql` | Corrige RLS de update para enforçar cutoff de 36h no banco | ✅ Jun 2026 |

## Como fazer uma migração futura

Criar `003_descricao.sql`, correr no Supabase, marcar acima.

Exemplo de migração segura (adicionar coluna):
```sql
alter table matches add column if not exists venue text;
```

Nunca usar `drop column`, `drop table`, ou `truncate` com dados reais.
