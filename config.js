/* FitRPG pública de teste — configuração.
   MODO LOCAL (padrão, sem nada a configurar):
     - Contas de teste Mah / Ramiro Jr funcionam no navegador.
     - Dados ficam no localStorage DESTE navegador.
     - NÃO sincroniza entre dois celulares/navegadores diferentes.
     - Serve para testar telas, avatar, bosses e regras sozinha.
   MODO SUPABASE (grátis, para os dois usarem ao mesmo tempo):
     1. Crie a conta grátis em supabase.com (ver DEPLOY-FREE.md).
     2. Rode supabase/schema.sql no SQL Editor do projeto.
     3. Cole aqui a URL e a chave ANON (Publishable) do projeto.
     4. Publique o site (Vercel/Netlify, grátis) — o link passa a ser público.
     5. Crie os dois usuários em Supabase > Authentication > Users
        (mah@fitrpg.teste e ramiro@fitrpg.teste) e rode supabase/seed.sql
        trocando os UUIDs pelos gerados.
   Sem URL/chave aqui, o app usa o modo local automaticamente.
   NUNCA cole a chave SERVICE_ROLE (secreta) aqui. */
window.FITRPG_CONFIG = {
  SUPABASE_URL: "https://offapmjhnfjltitqcfzt.supabase.co",
  SUPABASE_ANON_KEY: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im9mZmFwbWpobmZqbHRpdHFjZnp0Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTY2NTQxMDEsImV4cCI6MjExMjIzMDEwMX0.c298ila0ntjlWnbL4TMLOsbfh2-rA9P3qhfrahsRTrU",
  MODE: "supabase" // "local" ou "supabase"
};
