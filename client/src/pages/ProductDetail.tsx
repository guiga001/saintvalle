import { useEffect, useMemo, useState } from "react";
import { Link, useLocation, useParams } from "wouter";
import { ChevronRight, Minus, Plus, ShieldCheck, Truck, X } from "lucide-react";
import Seo from "@/components/Seo";
import ProductCard from "@/components/shop/ProductCard";
import { ProductGrid, Reveal, SectionHeading } from "@/components/shop/Section";
import { useCart } from "@/contexts/CartContext";
import { whatsAppRawLink } from "@/lib/cart";
import { formatPrice, installmentLabel } from "@/lib/format";
import { trpc } from "@/lib/trpc";
import type { ProductDto } from "@/lib/types";
import { FALLBACK_CATALOG } from "@/lib/catalogFallback";
import { CATEGORY_LABEL } from "@shared/shop";
import NotFound from "./NotFound";

export default function ProductDetail() {
  const params = useParams<{ slug: string }>();
  const [, navigate] = useLocation();
  const { addLine } = useCart();

  const { data, isLoading, isError } = trpc.catalog.get.useQuery(
    { slug: params.slug ?? "" },
    { enabled: Boolean(params.slug), retry: false },
  );
  const { data: related } = trpc.catalog.related.useQuery(
    { slug: params.slug ?? "", limit: 4 },
    { enabled: Boolean(params.slug) },
  );

  const product = (data as ProductDto | undefined) ?? FALLBACK_CATALOG.find(item => item.slug === params.slug);
  const purchasePending = Boolean(product && (!product.images.length || !product.sizes.length));
  const relatedProducts = related?.length
    ? related
    : product
      ? FALLBACK_CATALOG.filter(item => item.category === product.category && item.slug !== product.slug).slice(0, 4)
      : [];
  const [activeImage, setActiveImage] = useState(0);
  const [size, setSize] = useState<string>("");
  const [quantity, setQuantity] = useState(1);
  const [error, setError] = useState("");
  const [chartUrl, setChartUrl] = useState<string | null>(null);
  const [chartOpen, setChartOpen] = useState(false);

  useEffect(() => {
    if (!product?.slug) {
      setChartUrl(null);
      return;
    }
    const url = `/products/${product.slug}-guia.webp`;
    let alive = true;
    const probe = new Image();
    probe.onload = () => {
      if (alive && probe.naturalWidth > 100) setChartUrl(url);
    };
    probe.onerror = () => {
      if (alive) setChartUrl(null);
    };
    probe.src = url;
    return () => {
      alive = false;
    };
  }, [product?.slug]);

  useEffect(() => {
    setActiveImage(0);
    setSize("");
    setQuantity(1);
    setError("");
    setChartOpen(false);
    window.scrollTo({ top: 0, behavior: "auto" });
  }, [params.slug]);

  const jsonLd = useMemo(() => {
    if (!product) return undefined;
    return {
      "@context": "https://schema.org",
      "@type": "Product",
      name: product.name,
      image: product.images.map(i => `${window.location.origin}${i}`),
      description: product.description,
      brand: { "@type": "Brand", name: product.brand },
      color: product.color,
      offers: {
        "@type": "Offer",
        priceCurrency: "BRL",
        price: (product.priceCents / 100).toFixed(2),
        ...(!purchasePending && { availability: "https://schema.org/InStock" }),
        url: `${window.location.origin}/produto/${product.slug}`,
      },
    };
  }, [product]);

  if (isLoading) {
    return (
      <div className="container py-16">
        <div className="grid gap-10 lg:grid-cols-2">
          <div className="aspect-[4/5] animate-pulse bg-sand/40" />
          <div className="space-y-4">
            <div className="h-3 w-24 animate-pulse bg-sand/60" />
            <div className="h-10 w-3/4 animate-pulse bg-sand/60" />
            <div className="h-6 w-28 animate-pulse bg-sand/60" />
          </div>
        </div>
      </div>
    );
  }

  if (!product) return <NotFound />;

  const handleAdd = () => {
    if (!size) {
      setError("Selecione um tamanho para continuar.");
      return;
    }
    setError("");
    addLine(
      {
        productId: product.id,
        slug: product.slug,
        name: product.name,
        color: product.color,
        size,
        priceCents: product.priceCents,
        image: product.images[0] ?? "",
      },
      quantity,
    );
  };

  return (
    <>
      <Seo
        title={`${product.name} — ${product.brand}`}
        description={`${product.description.slice(0, 150)} Compre na SAINT VALLE com atendimento pelo WhatsApp.`}
        image={product.images[0]}
        jsonLd={jsonLd}
      />

      <div className="container pt-6">
        <nav aria-label="Trilha de navegação" className="flex flex-wrap items-center gap-2 text-[10px] uppercase tracking-[0.16em] text-stone">
          <Link href="/" className="hover:text-ink">
            Início
          </Link>
          <ChevronRight className="h-3 w-3" />
          <Link href={`/categoria/${product.category}`} className="hover:text-ink">
            {CATEGORY_LABEL[product.category]}
          </Link>
          <ChevronRight className="h-3 w-3" />
          <span className="text-ink">{product.name}</span>
        </nav>
      </div>

      <section className="container py-8 lg:py-12">
        <div className="grid gap-10 lg:grid-cols-[1.05fr_1fr] lg:gap-16">
          {/* Galeria */}
          <div>
            <div className="relative aspect-[4/5] overflow-hidden bg-white">
              {product.images[activeImage] ? (
                <img
                  src={product.images[activeImage]}
                  alt={`${product.name} — imagem ${activeImage + 1}`}
                  className="h-full w-full object-cover"
                  loading="eager"
                />
              ) : (
                <div className="flex h-full flex-col items-center justify-center gap-2 bg-sand/20 px-8 text-center text-sm text-stone">
                  <span>Imagem original pendente</span>
                  <span className="text-xs">Aguardando confirmação no PortalDrop</span>
                </div>
              )}
              {product.isNew && (
                <span className="absolute left-4 top-4 bg-paper px-2.5 py-1 text-[9px] uppercase tracking-[0.18em]">
                  Novo
                </span>
              )}
            </div>
            {product.images.length > 1 && (
              <div className="mt-3 flex gap-3 overflow-x-auto no-scrollbar">
                {product.images.map((img, i) => (
                  <button
                    key={img}
                    type="button"
                    onClick={() => setActiveImage(i)}
                    aria-label={`Ver imagem ${i + 1}`}
                    className={`relative h-24 w-20 shrink-0 overflow-hidden border bg-white transition ${
                      activeImage === i ? "border-ink" : "border-transparent opacity-70 hover:opacity-100"
                    }`}
                  >
                    <img src={img} alt="" aria-hidden className="h-full w-full object-cover" loading="lazy" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Informações */}
          <div className="lg:sticky lg:top-28 lg:self-start">
            <p className="overline text-stone">{product.brand}</p>
            <h1 className="mt-3 font-serif text-[2.2rem] leading-[1.05] sm:text-4xl lg:text-[2.8rem]">
              {product.name}
            </h1>

            <div className="mt-5 flex flex-wrap items-baseline gap-x-4 gap-y-1">
              <p className="font-serif text-3xl price-tabular">{formatPrice(product.priceCents)}</p>
              <p className="text-xs text-stone">{installmentLabel(product.priceCents)}</p>
            </div>

            <p className="mt-6 text-sm leading-relaxed text-stone">{product.description}</p>

            <div className="mt-6 flex items-center gap-2 text-xs text-stone">
              <span className="inline-block h-3 w-3 rounded-full border border-line" style={{ background: swatch(product.color) }} />
              Cor: <span className="text-ink">{product.color}</span>
            </div>

            <div className="mt-8">
              <div className="flex items-baseline justify-between">
                <h2 className="overline">Tamanho</h2>
                <div className="flex items-baseline gap-4">
                  {chartUrl && (
                    <button
                      type="button"
                      onClick={() => setChartOpen(true)}
                      className="text-[10px] uppercase tracking-[0.16em] underline underline-offset-4 hover:text-ink"
                    >
                      Guia de medidas
                    </button>
                  )}
                  <span className="text-[10px] uppercase tracking-[0.16em] text-stone">
                    {purchasePending ? "A confirmar no fornecedor" : product.sizes.length === 1 ? "Tamanho único" : `${product.sizes.length} opções`}
                  </span>
                </div>
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                {product.sizes.map(s => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => {
                      setSize(s);
                      setError("");
                    }}
                    aria-pressed={size === s}
                    className={`min-w-[3.25rem] border px-4 py-3 text-xs uppercase tracking-[0.08em] transition ${
                      size === s
                        ? "border-ink bg-ink text-white"
                        : "border-line bg-white/60 hover:border-ink"
                    }`}
                  >
                    {s}
                  </button>
                ))}
                {purchasePending && (
                  <p className="w-full text-xs leading-relaxed text-stone">
                    Foto original e tamanhos ainda não foram confirmados. Consulte a disponibilidade pelo WhatsApp.
                  </p>
                )}
              </div>
              {error && <p className="mt-3 text-xs text-destructive">{error}</p>}
            </div>

            <div className="mt-6">
              <h2 className="overline">Quantidade</h2>
              <div className="mt-4 inline-flex items-center border border-line bg-white/60">
                <button
                  type="button"
                  aria-label="Diminuir quantidade"
                  onClick={() => setQuantity(q => Math.max(1, q - 1))}
                  className="flex h-11 w-11 items-center justify-center"
                >
                  <Minus className="h-3.5 w-3.5" />
                </button>
                <span className="w-10 text-center text-sm price-tabular">{quantity}</span>
                <button
                  type="button"
                  aria-label="Aumentar quantidade"
                  onClick={() => setQuantity(q => Math.min(99, q + 1))}
                  className="flex h-11 w-11 items-center justify-center"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            <div className="mt-8 space-y-3">
              <button
                type="button"
                onClick={handleAdd}
                disabled={purchasePending}
                className="btn-ink w-full disabled:cursor-not-allowed disabled:opacity-50"
              >
                {purchasePending ? "Aguardando confirmação" : "Adicionar à sacola"}
              </button>
              <a
                href={whatsAppRawLink(
                  purchasePending
                    ? `Olá! Tenho interesse em ${product.name} (${product.color}) na SAINT VALLE. O anúncio correspondente, a foto original e os tamanhos ainda estão pendentes de confirmação. Pode verificar a disponibilidade antes da compra?\nQuantidade desejada: ${quantity}\nPreço informado: ${formatPrice(product.priceCents)}`
                    : `Olá! Gostaria de comprar ${product.name} (${product.color}) na SAINT VALLE.${
                        size ? `\nTamanho: ${size}` : ""
                      }\nQuantidade: ${quantity}\nValor unitário: ${formatPrice(product.priceCents)}`,
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-outline w-full"
              >
                {purchasePending ? "Consultar e comprar pelo WhatsApp" : "Comprar pelo WhatsApp"}
              </a>
            </div>

            <ul className="mt-8 space-y-3 border-t border-line pt-6 text-xs text-stone">
              <li className="flex items-start gap-3">
                <Truck className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={1.25} />
                Envio para todo o Brasil. Frete e prazo confirmados no atendimento.
              </li>
              <li className="flex items-start gap-3">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={1.25} />
                {purchasePending
                  ? "Produto incluído com preço informado; disponibilidade, foto e tamanhos aguardam confirmação do fornecedor."
                  : "Tamanhos exibidos conforme a disponibilidade atual. Peças em poucas unidades."}
              </li>
            </ul>

            <details className="group mt-6 border-t border-line pt-4">
              <summary className="flex cursor-pointer items-center justify-between text-[11px] uppercase tracking-[0.18em]">
                Detalhes da peça
                <Plus className="h-3.5 w-3.5 transition group-open:rotate-45" />
              </summary>
              <div className="pt-4 text-sm leading-relaxed text-stone">
                <p>{product.description}</p>
                <p className="mt-3">
                  Marca: {product.brand} · Categoria: {CATEGORY_LABEL[product.category]} · Tamanhos disponíveis:{" "}
                  {purchasePending ? "Pendente de confirmação no fornecedor." : `${product.sizes.join(", ")}.`}
                </p>
              </div>
            </details>
          </div>
        </div>
      </section>

      {relatedProducts.length > 0 && (
        <section className="border-t border-line">
          <div className="container py-16">
            <SectionHeading overline="Combina com" title="Você também pode gostar" href="/produtos" />
            <div className="mt-10">
              <ProductGrid>
                {(relatedProducts as ProductDto[]).map((p, i) => (
                  <Reveal key={p.id} delay={i * 60}>
                    <ProductCard product={p} />
                  </Reveal>
                ))}
              </ProductGrid>
            </div>
          </div>
        </section>
      )}

      {chartOpen && chartUrl && (
        <div
          className="fixed inset-0 z-[80] flex items-center justify-center bg-ink/60 p-4 sm:p-8"
          role="dialog"
          aria-modal="true"
          aria-label={`Guia de medidas — ${product.name}`}
        >
          <button
            type="button"
            aria-label="Fechar guia de medidas"
            className="absolute inset-0 cursor-default"
            onClick={() => setChartOpen(false)}
          />
          <div className="relative w-full max-w-lg bg-paper p-5 sm:p-6">
            <div className="flex items-start justify-between gap-4 border-b border-line pb-4">
              <div>
                <p className="overline text-stone">Guia de medidas</p>
                <h2 className="mt-1 font-serif text-2xl leading-tight">{product.name}</h2>
              </div>
              <button type="button" aria-label="Fechar" onClick={() => setChartOpen(false)}>
                <X className="h-5 w-5" strokeWidth={1.25} />
              </button>
            </div>
            <img src={chartUrl} alt={`Tabela de medidas de ${product.name}`} className="mt-4 w-full" />
            <p className="mt-3 text-[11px] leading-relaxed text-stone">
              Medidas em centímetros, aferidas na peça. Pode haver variação de até 2 cm entre unidades.
            </p>
          </div>
        </div>
      )}
    </>
  );
}

function swatch(color: string): string {
  const c = color.toLowerCase();
  if (c.includes("preto")) return "#111111";
  if (c.includes("branco") || c.includes("off")) return "#F2EEE6";
  if (c.includes("bege")) return "#E2D3BB";
  if (c.includes("vinho") || c.includes("burgundy")) return "#5A1F26";
  if (c.includes("vermelh")) return "#A32424";
  if (c.includes("rosa") || c.includes("pink")) return "#E4B8B4";
  if (c.includes("marinho") || c.includes("navy")) return "#1D2A3A";
  if (c.includes("azul")) return "#2E5B8A";
  return "#D8D2C6";
}
