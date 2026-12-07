-- FitRPG — desbloqueio das contas de teste (TEST-ONLY).
-- Nível máximo (20, 8282 XP), 5000 moedas, PRO vitalício e pro_test=true
-- para mah@fitrpg.teste e ramiro@fitrpg.teste — SÓ para essas duas contas.
-- Nenhum outro usuário é afetado e as regras grátis/PRO não mudam.
-- Rode no SQL Editor do projeto Supabase fitrpg-teste.
-- NÃO rode em produção nem em nenhum outro projeto.
update public.profiles
set level = 20,
    total_xp = 8282,
    coins = 5000,
    plan = 'pro_lifetime',
    pro_test = true
where email in ('mah@fitrpg.teste', 'ramiro@fitrpg.teste');

-- Verificação: as duas contas devem voltar com level 20, 8282 XP,
-- 5000 moedas, plan pro_lifetime e pro_test true.
select email, level, total_xp, coins, plan, pro_test, chapter, boss_id
from public.profiles
where email in ('mah@fitrpg.teste', 'ramiro@fitrpg.teste')
order by email;
