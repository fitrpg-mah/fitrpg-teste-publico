# FitRPG — versão pública de teste (grátis)

Cópia de teste do protótipo FitRPG, como site público, com login real e dados compartilhados via Supabase (plano grátis).

**Leia primeiro:** `DEPLOY-FREE.md` — passo a passo para criar as 3 contas gratuitas (GitHub, Supabase, Vercel/Netlify) e publicar o link.

## Arquivos
- `index.html` — tela de login + app
- `app.js` — toda a lógica (missões, bosses, avatar, Social, treino conjunto, ranking, PRO de teste)
- `data.js` — dados extraídos do protótipo: 100 exercícios (98 + 2 personalizados), 35 bosses, 12 classes, 321 equipamentos (120 lendários), 55 estilos de cabelo, 40 cores de cabelo, 32 cores de olhos, traduções em 10 idiomas
- `avatar.js` — renderer pixel 56×76 transpilado de `Avatar.tsx` do protótipo
- `guide.js` — 67 templates de guia animado (bonequinho SVG) extraídos de `diagrams.tsx` do protótipo
- `assets/` — 35 artes de boss + 4 logos, arquivos originais copiados do protótipo
- `app.css` — Minimalismo Medieval, claro/escuro
- `config.js` — URL/chave Supabase (vazia = modo local)
- `supabase/schema.sql` — tabelas + RLS + GRANTs (inclui a correção de permissão do login)
- `supabase/seed.sql` — perfis limpos Mah / Ramiro Jr + amizade (Mah é `feiticeiro`, como no protótipo)
- `supabase/friend-requests.sql` — migração: status em `friendships` (pedido pendente/aceito), classe da Mah e leitura entre amigos aceitos (rodar no SQL Editor se o projeto já existia)
- `supabase/joint-training.sql` — migração: status em `joint_workouts` (convite pendente/ativo/recusado/concluído), fim de cada um e resultado comparativo, leitura das séries do parceiro (rodar no SQL Editor se o projeto já existia)
- `tests/verify.js` — verificação local das regras (rode com `node tests/verify.js`)
- `tests/e2e-stub.js`, `tests/smoke.js`, `tests/guide-test.js` — fluxos e telas no DOM mínimo
- `vercel.json`, `netlify.toml` — deploy estático gratuito

## Regras replicadas
XP +10+reps/série, +50 missão, +25 recorde · dano ao boss = HP/3 (+40 fraqueza) · 3 missões por boss · capítulos a partir do 1, reinício após todos · rotinas grátis máx. 4 · PRO teste liberado · nomes de exercícios nunca alterados.
