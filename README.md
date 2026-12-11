# SAINT VALLE

Boutique digital de moda masculina premium — estética old money / quiet luxury, catálogo enxuto de 27 peças e checkout conduzido pelo WhatsApp da loja.

## Stack

- **Frontend:** React 19 + Vite + Tailwind 4 + wouter (rotas) + TanStack Query, fontes Cormorant Garamond e Inter.
- **Backend:** Express + tRPC 11, sessão Manus OAuth, painel administrativo com `adminProcedure`.
- **Banco:** MySQL gerenciado via Drizzle ORM (`products`, `orders`, `subscribers`, `users`).
- **Imagens:** fotos reais do fornecedor Portal Drop em WebP 1400 px (`client/public/products/`), mais três imagens editoriais de campanha.

## Rodando localmente

```bash
pnpm install
pnpm db:push     # gera e aplica as migrações
pnpm dev         # http://localhost:3000
```

O catálogo é carregado automaticamente no boot (`ensureCatalogSeeded`), de forma idempotente: só insere produtos cujo `slug` ainda não existe. Para recarregar fotos/tamanhos/descrições a partir de `shared/catalog.ts` em um banco já populado, atualize as linhas por `slug` (ver seção "Catálogo").

```bash
pnpm check   # tsc --noEmit
pnpm test    # vitest (mensagem do WhatsApp, sacola, auth)
pnpm build   # bundle de produção
```

## Rotas

| Rota | Conteúdo |
|---|---|
| `/` | Home editorial: hero "Elevate your style.", The Saint Valle Selection, categorias, mais vendidos, manifesto, novidades, identidade, Instagram, newsletter |
| `/produtos` | Coleção completa com busca, filtros (categoria, marca, preço) e ordenação |
| `/categoria/:slug` | Bonés, Bermudas & Shorts, Slides, Camisetas, Polos |
| `/produto/:slug` | Galeria, descrição, tamanhos disponíveis, quantidade, sacola, WhatsApp, guia de medidas, relacionados |
| `/sacola` | Itens, quantidades, subtotal, dados de entrega e finalização pelo WhatsApp |
| `/sobre` | Manifesto e princípios da marca |
| `/politicas` | Pedido, pagamento, entrega, trocas, tamanhos, privacidade, contato |
| `/admin` | Painel protegido: CRUD de produtos e acompanhamento de pedidos |

`client/public/manus-routes.json` descreve as rotas de página para o runtime.

## Catálogo

- Fonte única: `shared/catalog.ts` (27 produtos com nome, preço, tamanhos e fotos). `docs/catalogo-mapeamento.md` registra a página do fornecedor usada para cada peça e `docs/catalog-source.json` guarda os dados brutos.
- Regra de imagens: cada produto usa as fotos do anúncio correspondente do fornecedor, conferidas por marca, cor e modelo. Tabelas de medidas foram separadas das galerias e viraram o "Guia de medidas" da página de produto (`/products/<slug>-guia.webp`).
- Tamanhos: apenas os listados na página do produto no fornecedor; pares de slides ("39/40") foram abertos em numerações individuais.
- Preços são sempre lidos do banco no checkout; o cliente nunca envia valores.

## Checkout WhatsApp

O botão **Finalizar pedido** monta a mensagem em `client/src/lib/cart.ts` no formato definido pela marca:

```
Olá! Gostaria de realizar um pedido na SAINT VALLE.

*MEU PEDIDO*

Produto 1: <nome>
Cor: <cor>
Tamanho: <tamanho>
Quantidade: <n>
Valor unitário: R$ <valor>
Subtotal: R$ <valor>

*RESUMO DO PEDIDO*

Quantidade de produtos: <n> unidades.
Valor total: R$ <valor>.

Nome do cliente: <nome>

CEP: <cep>

Endereço: <endereço>
```

O link é montado com `encodeURIComponent` para `https://wa.me/5581982717213`. A janela é aberta de forma síncrona no clique (evitando bloqueio de pop-up), o pedido é registrado em `orders` para consulta no painel e a página mostra um estado "Pedido preparado" com link alternativo. A loja nunca afirma que o pedido foi concluído: a confirmação é feita pelo atendimento depois que o cliente envia a mensagem.

## Painel administrativo

`/admin` exige sessão Manus com papel `admin` (proprietário do projeto). Sem sessão, mostra o card de login (`startLogin`); com sessão sem permissão, mostra o bloqueio. Recursos:

- listar todos os produtos (inclusive ocultos), criar, editar e remover;
- editar nome, slug, categoria, marca, cor, preço, descrição, fotos (uma URL por linha), tamanhos, destaque/mais vendido/novidade e visibilidade;
- listar pedidos com itens, total, dados de entrega e status (novo, em atendimento, concluído).

## Estrutura

```
client/src/
  components/layout/    Header, Footer, MobileMenu, SearchPanel, Wordmark
  components/shop/      ProductCard, CatalogView, Section
  components/cart/      CartDrawer
  contexts/             CartContext (localStorage)
  pages/                Home, Products, Category, ProductDetail, Cart, About, Policies, Admin
  lib/                  cart (mensagem), format, types
server/                 routers.ts, db.ts, seed.ts, _core/
shared/                 shop.ts (marca, categorias), catalog.ts
drizzle/                schema.ts e migrações
docs/                   mapeamento do catálogo e dados brutos
```

## SEO e acessibilidade

- Título, descrição, canonical, Open Graph/Twitter e JSON-LD por página (`Product`, `BreadcrumbList`, `ClothingStore`).
- `/sitemap.xml` e `/robots.txt` (painel e sacola fora do índice).
- Imagens com `alt` descritivo, `loading` adequado e dimensões estáveis; navegação por teclado, `aria-*` nos controles e link "Pular para o conteúdo".
