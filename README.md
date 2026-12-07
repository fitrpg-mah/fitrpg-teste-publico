# FitRPG — versão pública de teste (grátis)

Cópia de teste do protótipo FitRPG, como site público, com login real e dados compartilhados via Supabase (plano grátis).

**Leia primeiro:** `DEPLOY-FREE.md` — passo a passo para criar as 3 contas gratuitas (GitHub, Supabase, Vercel/Netlify) e publicar o link.

## Arquivos
- `index.html` — tela de login + app
- `app.js` — toda a lógica (missões, bosses, avatar, Social, treino conjunto, ranking, PRO de teste)
- `data.js` — dados: 98 exercícios, 35 bosses, 12 classes, 120 lendários, traduções em 10 idiomas
- `app.css` — Minimalismo Medieval, claro/escuro
- `config.js` — URL/chave Supabase (vazia = modo local)
- `supabase/schema.sql` — tabelas + RLS
- `supabase/seed.sql` — perfis limpos Mah / Ramiro Jr + amizade
- `tests/verify.js` — verificação local das regras (rode com `node tests/verify.js`)
- `vercel.json`, `netlify.toml` — deploy estático gratuito

## Regras replicadas
XP +10+reps/série, +50 missão, +25 recorde · dano ao boss = HP/3 (+40 fraqueza) · 3 missões por boss · capítulos a partir do 1, reinício após todos · rotinas grátis máx. 4 · PRO teste liberado · nomes de exercícios nunca alterados.
