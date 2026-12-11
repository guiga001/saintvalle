# SAINT VALLE — Requisitos

## Marca e identidade

- Nome SAINT VALLE, moda masculina premium casual/lifestyle; estética old money, preppy, quiet luxury.
- Paleta: preto #111111, branco #FFFFFF, bege #E8E0D3, cinza #777777, fundo #F7F6F3.
- Títulos em serifada (Cormorant Garamond), textos/botões em Inter. Logotipo tipográfico SAINT VALLE com espaçamento refinado.
- Visual minimalista, sem aparência de template nem de imagem gerada por IA.

## Navegação

- Cabeçalho com logotipo, Início, Todos os produtos, Bonés, Bermudas & Shorts, Slides, Calças Jeans, Camisetas, Polos, Suéteres, Moletons, ícone de pesquisa e sacola. Responsivo com menu mobile elegante.
- Banner principal com “ELEVATE YOUR STYLE.”, texto secundário “Descubra uma seleção de peças que traduzem elegância, autenticidade e estilo.” e botão “EXPLORAR COLEÇÃO”; fotografia editorial masculina.
- Seções: THE SAINT VALLE SELECTION (destaques), categorias (8), mais vendidos, novidades, nossa identidade, newsletter, Instagram configurável na página inicial e rodapé com categorias, WhatsApp/atendimento e endereço (sem link de Instagram, e-mail ou seção Políticas).

## Catálogo

- Preservar os 27 produtos existentes e cadastrar os 30 produtos especificados, com os preços finais informados pelo cliente; nunca exibir custos do fornecedor. Produtos com duplicidade plausível ficam ocultos até a confirmação.
- Categorias: Bonés, Bermudas & Shorts, Slides, Calças Jeans, Camisetas, Polos, Suéteres e Moletons. Produto pendente de correspondência exata, foto ou tamanho do fornecedor deve ser identificado e não pode receber informação substituta.
- Imagens reais do fornecedor (Portal Drop), conferindo marca, cor e modelo; imagem exata por produto, galeria quando houver. Sem imagens genéricas ou inventadas. Sem foto ou tamanho confirmado, a sacola fica indisponível para esse item e o WhatsApp oferece consulta; produtos com duplicidade plausível ficam fora da vitrine até revisão.
- Página individual por produto: galeria, nome, preço, descrição em PT-BR sem inventar tecidos/composição, tamanhos reais, quantidade, adicionar à sacola, comprar pelo WhatsApp, relacionados.

## Tamanhos e quantidades

- Roupas: PP, P, M, G, GG, EG — somente os tamanhos realmente disponíveis no fornecedor.
- Slides: numeração de calçado conforme disponibilidade; bonés: tamanho único quando confirmado.
- Quantidade 1, 2, 3… e múltiplos produtos diferentes na sacola.

## Sacola

- Adicionar, remover, alterar quantidade e tamanho, ver preços unitários, subtotais e total. Persistente em localStorage (sobrevive a recarregar), funcional em mobile e desktop.

## WhatsApp (prioridade máxima)

- Número 5581982717213 (https://wa.me/5581982717213).
- “Finalizar pedido” abre a conversa com mensagem pronta, montada dinamicamente via `encodeURIComponent`, com cabeçalho “Olá! Gostaria de realizar um pedido na SAINT VALLE.”, bloco *MEU PEDIDO* (produto, cor, tamanho, quantidade, valor unitário, subtotal), *RESUMO DO PEDIDO* (quantidade total e valor total), campos Nome do cliente, CEP e Endereço.
- O cliente confirma e envia manualmente; a loja nunca afirma pedido concluído antes do atendimento.

## Experiência de compra

- Busca por nome, filtros por categoria, marca e preço, ordenação menor/maior preço, destaques, responsivo, animações discretas, feedback ao adicionar à sacola.

## Mobile

- Layout adaptado, menu mobile, cards organizados, imagens grandes, botões fáceis de tocar, sacola acessível, checkout simples, sem cortes ou sobreposições.

## Painel administrativo

- Protegido por autenticação (Manus OAuth, papel admin), separado da loja, sem credenciais no código público.
- Adicionar/editar/remover produtos, preços, descrições, fotos, tamanhos, disponibilidade, destaque; consultar pedidos recebidos.

## SEO e desempenho

- SEO por página (title, description, canonical, OG), URLs amigáveis, dados estruturados de produto, imagens otimizadas, estrutura semântica, acessibilidade, proteção de dados do cliente.
