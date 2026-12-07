# FitRPG — Versão pública de teste (GRÁTIS)

**O que é:** uma cópia de teste do FitRPG, exatamente com as regras do protótipo, como um site público. Mah e Ramiro Jr entram cada um na sua conta, ao mesmo tempo, em qualquer navegador, e os dados se encontram no servidor — treino conjunto, PvP, rankings e Social funcionam entre os dois.

**O que NÃO é:** não é o app das lojas (App Store / Play Store). Não tem login Apple, pagamentos reais, IA real paga nem sincronização com Apple Health / Health Connect. Isso fica para o lançamento.

## O que você precisa criar (só você pode — está no seu nome/e-mail)

São 3 contas gratuitas, nenhuma pede cartão:

| # | Conta | Para quê | Custo |
|---|-------|----------|-------|
| 1 | **GitHub** — github.com/signup | Guardar o código e ligar na hospedagem | Grátis |
| 2 | **Supabase** — supabase.com (entrar com GitHub) | Login real + banco de dados compartilhado (auth + Postgres, plano grátis: 500 MB, 50 mil usuários/mês) | Grátis |
| 3 | **Vercel** — vercel.com (entrar com GitHub) **ou Netlify** — netlify.com | Hospedar o site e gerar o link público | Grátis |

Se algum serviço pedir cartão, **pare e não continue** — o plano grátis desses três não pede cartão. Escolha o outro (Vercel ↔ Netlify).

## Passo a passo (30–45 min)

### 1. Subir o código para o GitHub
1. No GitHub, crie um repositório novo chamado `fitrpg-teste-publico` (público ou privado, como preferir).
2. Suba o conteúdo da pasta `web-publica/` (esta pasta) para ele — pode arrastar os arquivos na página do repositório, ou usar o GitHub Desktop.
3. Confira que `index.html`, `app.js`, `data.js`, `guide.js`, `avatar.js`, `config.js`, a pasta `assets/` (35 artes de boss + 4 logos) e a pasta `supabase/` estão lá.

### 2. Criar o banco no Supabase (grátis)
1. Em supabase.com, crie um projeto novo (nome `fitrpg-teste`, senha do banco — anote, é só do banco).
2. Espere o projeto ficar pronto. Em **SQL Editor → New query**, cole o conteúdo de `supabase/schema.sql` e clique em **Run**.
3. Em **Project Settings → API**, copie a **Project URL** e a chave **anon / Publishable** (NUNCA a `service_role`).

### 3. Ligar o app ao Supabase
1. Abra `config.js` no GitHub (ou no seu computador) e cole a URL e a chave anon:
   ```js
   SUPABASE_URL: "https://SEU-PROJETO.supabase.co",
   SUPABASE_ANON_KEY: "SUA-CHAVE-ANON",
   MODE: "supabase"
   ```
2. Salve. Sem isso, o app roda em modo local (só neste navegador, sem sincronizar entre os dois celulares).

### 4. Criar as duas contas de teste
1. No Supabase, vá em **Authentication → Users → Add user**:
   - `mah@fitrpg.teste` — senha `fitrpg-mah-2026` (troque depois em Perfil, se quiser)
   - `ramiro@fitrpg.teste` — senha `fitrpg-ramiro-2026`
   - Marque **Auto Confirm User** nos dois.
2. Copie o **UUID** de cada usuário (clique no usuário para ver).
3. Em **SQL Editor**, cole `supabase/seed.sql` trocando os dois UUIDs `00000000-...-0001` e `...-0002` pelos UUIDs reais, e clique em **Run**. Isso cria os perfis limpos (capítulo 1, nível 1, 0 XP, 0 moedas, PRO de teste liberado) e a amizade entre os dois.
4. **Se o projeto já existia** (deploy anterior): rode também `supabase/friend-requests.sql` no **SQL Editor**. Ele adiciona a coluna `status` em `friendships` (pedidos pendente/aceito), marca Mah↔Ramiro como aceitos, corrige a classe da Mah para `feiticeiro` e libera a leitura dos dados de treino entre amigos aceitos. Sem ele, o botão de aceitar pedido falha e o mini-perfil do amigo mostra zeros.
5. **Se o projeto já existia** (deploy anterior): rode também `supabase/joint-training.sql` no **SQL Editor**. Ele adiciona `status` (pending/active/declined/done), `host_finished`, `guest_finished` e `result` em `joint_workouts`, converte treinos conjuntos antigos (`open`) em ativos e libera a leitura das séries do parceiro (inserir continua sendo só as próprias séries). Sem ele, o convite de treino conjunto não chega ao outro no modo Supabase e o comparativo não carrega as séries do parceiro.

### 5. Publicar o link (Vercel — grátis)
1. Em vercel.com, **Add New → Project → Import** o repositório `fitrpg-teste-publico`.
2. Não precisa mudar nada (é site estático, sem build). Clique em **Deploy**.
3. Pronto: a Vercel dá um link tipo `https://fitrpg-teste-publico.vercel.app` — **esse é o link público**. Abra em qualquer navegador, nos dois celulares.
   - Netlify é igual: **Add new site → Import an existing project**, mesmo repositório.

## O que sincroniza no modo Supabase
Login (Auth), perfis (nível/XP/moedas/capítulo/boss), missões e dano ao boss, bosses derrotados, amizades e treinos conjuntos com séries individuais. Medidas, loot, medalhas e rotinas personalizadas ficam no perfil local por enquanto — o schema já tem as tabelas (`measurements`, `loot_items`, `medals`, `routines`) para ligar depois.

## Como testar (os dois ao mesmo tempo)
1. Mah abre o link no navegador dela e entra com `mah@fitrpg.teste`.
2. Ramiro abre o **mesmo link** no navegador dele e entra com `ramiro@fitrpg.teste`.
3. Cada um fica na sua conta — ninguém troca a conta do outro (diferente do protótipo, aqui a sessão é por login, não uma conta global).
4. Em **Social**, os dois já são amigos. Testem: treino conjunto, PvP, ranking mensal.
5. Boss: cada missão dá `HP ÷ 3` de dano (+40 se usar a fraqueza com 3+ séries). **3 missões derrotam o boss**, o capítulo avança, e o boss derrotado aparece em **Histórico → Bosses derrotados**.

## Modo local (sem Supabase — só para ver as telas)
Se abrir `index.html` direto ou publicar sem configurar o Supabase, o app usa o modo local:
- Botões **Entrar como Mah / Ramiro Jr** funcionam na hora.
- Os dados ficam no `localStorage` **deste navegador**. Duas abas do mesmo navegador funcionam ao mesmo tempo (a sessão é por aba).
- **Não sincroniza entre dois celulares.** Para isso, faça os passos 2–5 acima.

## Diferenças honestas em relação ao protótipo
- **Arte:** as artes dos bosses e os 4 logos são os arquivos originais do protótipo, copiados para `assets/` (35 arquivos `boss-*.webp` + `logo-full/header` claro/escuro). O avatar usa o mesmo renderer pixel 56×76 do protótipo (`avatar.js`, transpilado de `Avatar.tsx`) e os guias de exercício usam as poses do protótipo (`guide.js`, 67 templates de `diagrams.tsx`). Não há fotos/GIFs de exercícios: por decisão da própria Mah, o guia é texto + bonequinho animado.
- **Treinador de IA:** geração por regras locais, com o mesmo questionário. Não chama nenhuma IA paga. O serviço de IA real é um plug-in posterior (custa por uso).
- **Saúde:** só entrada manual de peso/medidas. O navegador não lê Apple Health / Health Connect — isso só existe no app nativo, no lançamento. Nenhuma sincronização foi fingida.
- **Login:** e-mail + senha reais (Supabase Auth). Login Google é possível depois, grátis, pelo Supabase (precisa ativar o provedor Google lá). Sign in with Apple exige conta Apple Developer paga (US$ 99/ano) — fica para o lançamento.
- **Pagamentos:** PRO de teste liberado, sem cobrança. Os preços (Mensal R$ 12,90 / Anual R$ 99,90 / Vitalício R$ 429,90) aparecem só como texto. Pagamento real só nas lojas, com StoreKit / Google Play Billing.
- **Anúncios:** nenhum nesta versão de teste.
- **Contas de teste:** as senhas acima são só de teste. Troquem depois que o deploy estiver no ar, e não usem senha real de e-mail aqui.

## Segurança
- Nunca publique a chave `service_role` do Supabase.
- O link público é de teste: qualquer pessoa com o link vê a tela de login, mas só entra quem tiver uma conta criada por você no Supabase.
- Backup: em **Configurações → Exportar backup (JSON)**. Sem backup, apagar os dados do navegador apaga o progresso local.
