# SAINT VALLE — Arquitetura

## Stack

- **Frontend:** React 19 + Vite + Tailwind 4 + wouter (rotas), tRPC client, TanStack Query.
- **Backend:** Express + tRPC (`server/routers.ts`), Drizzle ORM sobre MySQL gerenciado.
- **Autenticação:** Manus OAuth (template `web-db-user`); papel `admin` liberado para o proprietário do projeto (`OWNER_OPEN_ID`) e para usuários promovidos no banco.
- **Imagens de produto:** baixadas do catálogo público do fornecedor e servidas localmente em `client/public/products/` (WebP otimizado), evitando hotlink e garantindo carregamento rápido. Novas fotos só entram após confirmar marca, modelo e cor no anúncio; itens sem correspondência ficam sem foto substituta.
- **Pedidos:** checkout via WhatsApp (link `wa.me` com mensagem montada no cliente). O pedido também é registrado no banco (`orders`) para consulta no painel, sem expor custos internos.
- **Deploy:** container Docker (`pnpm build` → `node dist/index.js`), health check `/api/health`.

## Estrutura

```
client/src/
  pages/          Home, Category, Product, Search, Cart, About, Admin*
  components/     layout (Header, Footer, MobileMenu), commerce (ProductCard, ProductGrid, CartDrawer), ui/*
  contexts/       CartContext (localStorage), SearchContext? (não necessário)
  lib/            format (BRL), whatsapp (mensagem), trpc, cart types
server/
  routers.ts      catálogo público + pedidos + admin (CRUD de produtos/pedidos)
  db.ts           consultas Drizzle
  seed.ts         inclusão incremental dos itens ausentes do catálogo (idempotente, preserva linhas existentes)
shared/
  catalog.ts      dados-fonte do catálogo (nome, marca, cor, preço, imagens, tamanhos)
  const.ts        categorias, WhatsApp, marca
drizzle/schema.ts produtos, imagens/tamanhos (JSON), pedidos
```

## Design

**Design Movement:** editorial de boutique europeia — old money / quiet luxury, referência em casas como Loro Piana e Ralph Lauren Purple Label, com respiro de revista impressa.

**Core Principles**

1. O produto é o protagonista: fotografia grande, fundo neutro, nenhum elemento competindo.
2. Silêncio visual: hairlines de 1px, muito branco/ivory, tipografia pequena e espaçada no lugar de caixas coloridas.
3. Ritmo editorial: seções alternam respiro amplo, faixas de manifesto em serifada grande e grades assimétricas.
4. Sofisticação sem ornamento: nenhum gradiente chamativo, sombra pesada ou ícone decorativo.

**Color Philosophy**

O ivory `#F7F6F3` funciona como papel; o preto `#111111` é tinta; o bege `#E8E0D3` é a areia das campanhas de verão e aparece em faixas, chips de tamanho e no rodapé. O cinza `#777777` carrega metadados discretos. O branco puro fica reservado às fotografias de produto, criando contraste silencioso com o fundo marfim.

**Layout Paradigm**

Assimétrico e descentralizado: hero em duas colunas (texto à esquerda, fotografia sangrando à direita), cabeçalho de linhas finas com navegação centralizada, grades de produto com gutter largo e cards sem moldura, blocos de categoria numerados (01 — Bonés). Nada de grids simétricos centralizados no meio da tela.

**Signature Elements**

1. Wordmark serifado com tracking amplo, precedido e seguido por filetes horizontais finos.
2. Rótulos verticais/letter-spaced em caixa alta (`COLEÇÃO VERÃO`, `01 / 05`).
3. Filetes de 1px que separam seções e funcionam como sublinhado animado em links.

**Interaction Philosophy**

Movimento mínimo e intencional: o link cresce a partir da esquerda, a imagem do card troca suavemente no hover, a sacola desliza da direita. Feedback é tipográfico (“Adicionado à sacola”) mais do que colorido.

**Animation**

Durações de 200–450ms, easing `cubic-bezier(.22,1,.36,1)`. Entrada de seções com fade/translate de 12px ao entrar na viewport (uma vez). Hover de imagem com scale 1.03 e crossfade para a segunda foto. Nada de parallax exagerado.

**Typography System**

- Títulos: Cormorant Garamond (400/500/600), títulos de seção em 40–72px, line-height 0.95–1.05, caixa alta apenas em labels.
- Texto/UI: Inter (400/500), 13–15px, tracking 0.02em em labels, 0.18em em overlines.
- Preços: Inter 500 com tabular-nums; preços grandes em serifada quando em destaque.

**Brand Essence**

Boutique digital de moda masculina premium para o homem que prefere discrição a logotipos — curadoria enxuta, peças clássicas e atendimento pessoal pelo WhatsApp. Personalidade: discreta, segura, atemporal.

**Brand Voice**

Frases curtas, afirmativas, sem superlativos de varejo. Exemplos: “Peças que falam baixo.” / “Sua seleção está pronta para o atendimento.”

**Wordmark & Logo**

“SAINT VALLE” em Cormorant Garamond 500, caixa alta, tracking 0.34em, com filete de 1px acima e abaixo em versões horizontais; versão compacta “SV” em círculo fino para favicon.

**Signature Brand Color**

Preto tinta `#111111`, sustentado pelo bege areia `#E8E0D3` como cor de apoio.
