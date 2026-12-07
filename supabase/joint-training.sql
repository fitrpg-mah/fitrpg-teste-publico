-- FitRPG — treino conjunto com convite (rode no Supabase > SQL Editor, projeto fitrpg-teste)
-- NÃO foi executado no banco ainda: o responsável pela implantação roda este
-- arquivo e depois faz o redeploy do app. Idempotente — pode rodar mais de
-- uma vez sem duplicar nada.
--
-- O que muda:
--  1. joint_workouts ganha status ('pending' / 'active' / 'declined' / 'done').
--     Convites antigos com status 'open' viram 'active' (antes do convite,
--     o treino conjunto começava direto, sem aceitar).
--  2. joint_workouts ganha host_finished / guest_finished (jsonb com os
--     totais de cada um: xp, volumeKg, repsTotal, sets, cardioMin, cardioKm,
--     durationMin, coins, prCount, date) e result (jsonb com o comparativo
--     completo: totais, vencedores por métrica e por exercício) e finished_at.
--  3. joint_sets: antes só quem fez a série podia LER as séries — o parceiro
--     não via as séries do outro. Agora os dois participantes leem as séries
--     do treino conjunto (só depois de aceito, pois só participantes leem);
--     inserir/alterar continua sendo só as próprias séries.
--  4. Grants repetidos para o arquivo ser independente (grant é idempotente).

-- 1. Status + resultado do treino conjunto
alter table public.joint_workouts
  add column if not exists status text not null default 'pending';
alter table public.joint_workouts
  add column if not exists host_finished jsonb not null default '{}'::jsonb;
alter table public.joint_workouts
  add column if not exists guest_finished jsonb not null default '{}'::jsonb;
alter table public.joint_workouts
  add column if not exists result jsonb;
alter table public.joint_workouts
  add column if not exists finished_at timestamptz;
-- Convites antigos ('open', de antes do convite) viram sessões ativas.
-- Estes UPDATEs precisam vir ANTES da constraint abaixo: o banco já tem
-- linhas com status='open' e a constraint falharia nelas se fosse criada
-- antes da conversão.
update public.joint_workouts set status='active' where status='open';
update public.joint_workouts set status='active' where status is null or status='';
do $$
begin
  if not exists (select 1 from pg_constraint where conname='joint_workouts_status_check') then
    alter table public.joint_workouts
      add constraint joint_workouts_status_check
      check (status in ('pending','active','declined','done'));
  end if;
end $$;

-- 2. Séries do parceiro: leitura para os dois participantes do treino.
-- Antes: "joint sets participants" (for all, só user_id = auth.uid()).
drop policy if exists "joint sets participants" on public.joint_sets;
drop policy if exists "read joint sets of participants" on public.joint_sets;
create policy "read joint sets of participants" on public.joint_sets
  for select using (
    auth.uid() = user_id
    or exists (select 1 from public.joint_workouts j
      where j.id = joint_sets.joint_id
        and (j.host_id = auth.uid() or j.guest_id = auth.uid()))
  );
drop policy if exists "insert own joint sets" on public.joint_sets;
create policy "insert own joint sets" on public.joint_sets
  for insert with check (auth.uid() = user_id);
drop policy if exists "update own joint sets" on public.joint_sets;
create policy "update own joint sets" on public.joint_sets
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
drop policy if exists "delete own joint sets" on public.joint_sets;
create policy "delete own joint sets" on public.joint_sets
  for delete using (auth.uid() = user_id);

-- 3. Grants (já existiam no schema; repetidos aqui para o arquivo ser
-- independente — grant é idempotente).
grant select, insert, update, delete on public.joint_workouts to authenticated;
grant select, insert, update, delete on public.joint_sets to authenticated;

-- Conferência rápida após rodar:
-- select id, routine_name, status from public.joint_workouts;
-- select policyname, cmd from pg_policies where tablename = 'joint_sets';
