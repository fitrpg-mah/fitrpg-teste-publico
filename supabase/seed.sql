-- FitRPG — seed das contas de teste (rode DEPOIS de criar os usuários
-- em Authentication > Users, e troque os UUIDs abaixo pelos UUIDs reais).
-- Perfis LIMPOS, como um novo usuário: capítulo 1, nível 1, 0 XP,
-- 0 moedas. PRO de teste liberado (pro_test=true, plan=pro_lifetime)
-- para testar tudo sem cobrança real. NENHUMA cobrança é feita aqui.
-- Mah
insert into public.profiles (id, email, hero_name, base, class_id, level, total_xp, coins, streak, plan, pro_test, code, chapter, cycle, boss_id, boss_hp)
values ('00000000-0000-0000-0000-000000000001', 'mah@fitrpg.teste', 'Mah', 'feminina', 'feiticeiro', 1, 0, 0, 0, 'pro_lifetime', true, 'FRPG-MAH01', 1, 1, 'desmotivacao', 300)
on conflict (id) do update set hero_name='Mah', class_id='feiticeiro', plan='pro_lifetime', pro_test=true;
-- Ramiro Jr
insert into public.profiles (id, email, hero_name, base, class_id, level, total_xp, coins, streak, plan, pro_test, code, chapter, cycle, boss_id, boss_hp)
values ('00000000-0000-0000-0000-000000000002', 'ramiro@fitrpg.teste', 'Ramiro Jr', 'masculina', 'guerreiro', 1, 0, 0, 0, 'pro_lifetime', true, 'FRPG-RAM01', 1, 1, 'desmotivacao', 300)
on conflict (id) do update set hero_name='Ramiro Jr', plan='pro_lifetime', pro_test=true;
-- Amizade mútua (Social / treino conjunto / ranking entre os dois)
insert into public.friendships (user_id, friend_id) values
 ('00000000-0000-0000-0000-000000000001','00000000-0000-0000-0000-000000000002'),
 ('00000000-0000-0000-0000-000000000002','00000000-0000-0000-0000-000000000001')
on conflict do nothing;
