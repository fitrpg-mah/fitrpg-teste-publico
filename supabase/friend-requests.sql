-- FitRPG — pedidos de amizade (rode no Supabase > SQL Editor, projeto fitrpg-teste)
-- NÃO foi executado no banco ainda: o responsável pela implantação roda este
-- arquivo e depois faz o redeploy do app. Idempotente — pode rodar mais de
-- uma vez sem duplicar nada.
--
-- O que muda:
--  1. friendships ganha status ('pending' / 'accepted' / 'declined').
--     As amizades que já existem (Mah <-> Ramiro) viram 'accepted'.
--  2. A classe da Mah é corrigida para 'feiticeiro' (o protótipo é feiticeiro;
--     o seed antigo tinha 'guerreiro' e isso escondia os trajes de roupão dela).
--  3. Quem recebe um pedido pode aceitar/recusar (UPDATE na linha endereçada
--     a ele). Antes só quem enviou podia mexer na linha.
--  4. Amigos aceitos podem ler os dados uns dos outros (treinos, medalhas e
--     bosses derrotados) para o mini-perfil, o PvP e o ranking mostrarem os
--     números REAIS do perfil do amigo — sem isso o app só via zeros.

-- 1. Coluna de status
alter table public.friendships
  add column if not exists status text not null default 'accepted';
do $$
begin
  if not exists (select 1 from pg_constraint where conname='friendships_status_check') then
    alter table public.friendships
      add constraint friendships_status_check
      check (status in ('pending','accepted','declined'));
  end if;
end $$;

-- Amizades já existentes (Mah <-> Ramiro) são aceitas, não pendentes.
update public.friendships set status='accepted' where status is null or status='';

-- 2. Classe da Mah: feiticeiro (igual ao protótipo)
update public.profiles set class_id='feiticeiro' where email='mah@fitrpg.teste';

-- 3. Políticas de pedidos de amizade
-- Quem envia já podia inserir (policy "own friendships"); o destinatário
-- precisa poder RESPONDER: aceitar (status='accepted') ou recusar ('declined').
drop policy if exists "respond to friend requests" on public.friendships;
create policy "respond to friend requests" on public.friendships
  for update using (auth.uid() = friend_id)
  with check (auth.uid() = friend_id);

-- 4. Amigos aceitos leem os dados de treino uns dos outros (só aceitos).
-- Sem estas policies, o mini-perfil/PvP/ranking do amigo mostrava zeros,
-- porque workouts/medals/boss_defeats só permitiam leitura do próprio dono.
drop policy if exists "read accepted friends workouts" on public.workouts;
create policy "read accepted friends workouts" on public.workouts
  for select using (
    exists (select 1 from public.friendships f
      where f.status='accepted'
        and ((f.user_id=auth.uid() and f.friend_id=workouts.owner)
          or (f.friend_id=auth.uid() and f.user_id=workouts.owner)))
  );
drop policy if exists "read accepted friends medals" on public.medals;
create policy "read accepted friends medals" on public.medals
  for select using (
    exists (select 1 from public.friendships f
      where f.status='accepted'
        and ((f.user_id=auth.uid() and f.friend_id=medals.owner)
          or (f.friend_id=auth.uid() and f.user_id=medals.owner)))
  );
drop policy if exists "read accepted friends defeats" on public.boss_defeats;
create policy "read accepted friends defeats" on public.boss_defeats
  for select using (
    exists (select 1 from public.friendships f
      where f.status='accepted'
        and ((f.user_id=auth.uid() and f.friend_id=boss_defeats.owner)
          or (f.friend_id=auth.uid() and f.user_id=boss_defeats.owner)))
  );

-- 5. Grants (já existiam no schema; repetidos aqui para o arquivo ser
-- independente — grant é idempotente).
grant select, insert, update, delete on public.friendships to authenticated;
grant select on public.workouts to authenticated;
grant select on public.medals to authenticated;
grant select on public.boss_defeats to authenticated;

-- Conferência rápida após rodar:
-- select user_id, friend_id, status from public.friendships;
-- select email, class_id from public.profiles where email in ('mah@fitrpg.teste','ramiro@fitrpg.teste');
