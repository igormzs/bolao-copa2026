-- Migração 002: Corrigir RLS de update para enforçar cutoff de 36h no banco
--
-- Problema: a policy anterior bloqueava updates só a partir do kickoff.
-- Utilizadores que acedessem a Supabase diretamente com o seu JWT podiam
-- editar palpites até ao momento do jogo (ignorando a regra de 36h da app).
--
-- Solução: a RLS passa a enforçar a mesma regra de 36h da aplicação.
-- Executar no SQL Editor do Supabase.

drop policy if exists "predictions_update_own_before_kickoff" on predictions;

create policy "predictions_update_own_before_kickoff" on predictions
for update
using (
  auth.uid() = user_id
  and exists (
    select 1 from matches m
    where m.id = predictions.match_id
      and m.match_date > now() + interval '36 hours'
  )
);
