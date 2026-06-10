-- Migração 003: Backfill leaderboard_cache para utilizadores existentes
--
-- Problema: utilizadores criados antes de Jun 2026 via painel admin não tinham
-- entrada em leaderboard_cache. Só aparecem no ranking se tiverem palpites
-- com resultado, ou se tiverem registado via /registar.
--
-- Esta migração insere todos os perfis ativos que ainda não têm linha na cache.
-- Segura para re-executar (insert ... on conflict do nothing).

insert into leaderboard_cache (user_id, total_points, group_points, knockout_points, matches_predicted, exact_scores, updated_at)
select
  p.id,
  0, 0, 0, 0, 0,
  now()
from profiles p
where p.is_active = true
  and not exists (
    select 1 from leaderboard_cache lc where lc.user_id = p.id
  );
