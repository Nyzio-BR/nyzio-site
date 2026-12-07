# Nyzio — site (Next.js)

Site “em breve” da Nyzio em **Next.js (App Router)**, deploy no **Cloudflare Workers via OpenNext** (`@opennextjs/cloudflare`), com **lista de espera persistida no Cloudflare D1**.

- Produção: https://nyzio.com.br (deploy via Git a partir da branch `main`)
- Repositório: https://github.com/Nyzio-BR/nyzio-site
- Lançamento oficial: **6 de março de 2027** (o countdown aponta para `2027-03-06T09:00:00-03:00`)

## O que tem aqui

- Página única em PT/EN/ES com o mesmo visual do site anterior (papel quente, verde escuro, Sora/Manrope/JetBrains Mono), agora em Next.js com metadata, Open Graph, sitemap, robots e JSON-LD.
- Seção **“Para quem é”** + formulário de **lista de espera** (nome, e-mail de trabalho, empresa, tipo de projeto novo/existente, descrição curta). As seções internas antigas “Diário de construção” e “Domínio e hospedagem” foram removidas. O `contato@nyzio.com.br` continua só como fallback.
- `POST /api/waitlist` grava no D1 (tabela `waitlist`, migration em `migrations/0001_waitlist.sql`), com validação e tratamento de e-mail duplicado (409).
- `GET /api/waitlist` lista as inscrições, protegido por `Authorization: Bearer <ADMIN_TOKEN>`.
- `/admin` — página simples para ver as inscrições e baixar CSV (pede o token, não o guarda; `noindex`).

## Rodar localmente

```bash
npm install
npm run dev          # só a página; a API responde 503 sem o binding D1
```

Teste de ponta a ponta com D1 local (recomendado):

```bash
cp .dev.vars.example .dev.vars   # e troque o token
npm run preview                  # build OpenNext (via `next build`) + wrangler dev com D1 local
```

Depois, em outro terminal:

```bash
curl -X POST http://localhost:8787/api/waitlist \
  -H 'content-type: application/json' \
  -d '{"name":"Teste","email":"teste@empresa.com.br","company":"Empresa Teste","project_type":"new","description":"Projeto novo de exemplo","language":"pt"}'
# -> {"ok":true,"id":"..."}

curl http://localhost:8787/api/waitlist \
  -H 'Authorization: Bearer dev-token-change-me'
# -> {"ok":true,"count":1,"entries":[...]}

curl http://localhost:8787/api/waitlist
# -> 401 {"ok":false,"error":"unauthorized"}
```

## Deploy (produção)

O deploy é via Git: push na `main` dispara o build no Worker `nyzio` (o `wrangler.json` aponta para `.open-next/worker.js`, gerado pelo build do OpenNext).

Antes do primeiro deploy desta versão, no painel da Cloudflare:

1. **Criar o D1** (Workers & Pages → D1): banco `nyzio-waitlist`, e anotar o `database_id`.
2. **Colocar o `database_id` no `wrangler.json`** (hoje está o placeholder `00000000-0000-0000-0000-000000000000`) e **aplicar a migration**: `npx wrangler d1 migrations apply nyzio-waitlist --remote`.
3. **Criar o secret**: `npx wrangler secret put ADMIN_TOKEN` (token forte, só o Anderson guarda).
4. Push na `main` e confirmar o deploy; depois testar o formulário em https://nyzio.com.br e conferir em https://nyzio.com.br/admin.

## Estrutura

- `src/app/page.tsx` — página (client component: idioma + countdown + formulário)
- `src/app/layout.tsx` — metadata/SEO, fontes, JSON-LD
- `src/lib/i18n.ts` — dicionários PT/EN/ES (170 chaves por idioma)
- `src/lib/waitlist.ts` — validação compartilhada
- `src/app/api/waitlist/route.ts` — POST/GET da lista de espera
- `src/app/admin/` — página interna de consulta
- `migrations/0001_waitlist.sql` — schema D1
- `wrangler.json` — Worker `nyzio`, binding D1 `DB`, assets OpenNext
