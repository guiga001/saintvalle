import { Link } from "wouter";
import { ArrowRight, ArrowUpRight, Instagram } from "lucide-react";
import Seo from "@/components/Seo";
import ProductCard from "@/components/shop/ProductCard";
import { ProductGrid, Reveal, SectionHeading } from "@/components/shop/Section";
import { BRAND, CATEGORY_LIST, WHATSAPP_URL } from "@shared/shop";
import type { CategorySlug } from "@shared/shop";
import { trpc } from "@/lib/trpc";
import type { ProductDto } from "@/lib/types";
import { getFallbackProducts } from "@/lib/catalogFallback";

const HERO = "/campaign/home-hero.webp";
const IDENTITY = "/campaign/brand-identity.webp";
const EDITORIAL = "/campaign/editorial.webp";
const CATEGORY_IMAGES: Record<CategorySlug, string> = {
  bones: "/products/bone-prl-classic-bege-claro-1.webp",
  bermudas: "/products/bermuda-prl-classic-red-1.webp",
  slides: "/products/slide-armani-classic-beige-1.webp",
  jeans: "/products/calca-jeans-prl-classic-denim-1.jpg",
  camisetas: "/products/camiseta-reserva-classic-red-1.webp",
  polos: "/products/polo-hugo-boss-classic-red-1.webp",
  sueteres: "/products/sueter-prl-classic-black-1.jpg",
  moletons: "/products/moletom-hugo-boss-essential-red-1.jpg",
};

function ProductSkeleton() {
  return (
    <div className="animate-pulse">
      <div className="aspect-[3/4] bg-sand/50" />
      <div className="mt-4 h-2.5 w-20 bg-sand/60" />
      <div className="mt-2 h-4 w-40 bg-sand/60" />
    </div>
  );
}

export default function Home() {
  const { data: products, isLoading } = trpc.catalog.list.useQuery({ limit: 40 });

  const list = products?.length ? (products as ProductDto[]) : getFallbackProducts({ limit: 40 });
  const featured = list.filter(p => p.featured).slice(0, 4);
  const bestsellers = list.filter(p => p.bestseller).slice(0, 4);
  const news = list.filter(p => p.isNew).slice(0, 4);

  return (
    <>
      <Seo
        title="SAINT VALLE — Moda masculina premium"
        description="Boutique digital de moda masculina premium: bonés, bermudas, slides, jeans, camisetas, polos, suéteres e moletons com curadoria discreta e atendimento pessoal pelo WhatsApp."
        image={HERO}
        jsonLd={{
          "@context": "https://schema.org",
          "@type": "ClothingStore",
          name: "SAINT VALLE",
          description:
            "Boutique de moda masculina premium com curadoria de bonés, bermudas, shorts, slides, jeans, camisetas, polos, suéteres e moletons.",
          url: window.location.origin,
          image: `${window.location.origin}${HERO}`,
          telephone: `+${BRAND.whatsappNumber}`,
          address: {
            "@type": "PostalAddress",
            addressLocality: "Recife",
            addressRegion: "PE",
            addressCountry: "BR",
          },
          sameAs: [BRAND.instagramUrl],
          priceRange: "R$ 119,90 – R$ 799,90",
        }}
      />

      {/* HERO */}
      <section className="relative">
        <div className="container">
          <div className="grid items-stretch gap-10 pb-16 pt-10 lg:min-h-[calc(100vh-9rem)] lg:grid-cols-[1fr_1.02fr] lg:gap-16 lg:pb-20 lg:pt-16">
            <div className="flex flex-col justify-center">
              <Reveal>
                <p className="overline text-stone">Coleção Verão · 2026</p>
              </Reveal>
              <Reveal delay={80}>
                <h1 className="mt-6 font-serif text-[3.15rem] uppercase leading-[0.92] tracking-[-0.01em] sm:text-[4.2rem] lg:text-[5.1rem] xl:text-[5.9rem]">
                  Elevate
                  <br />
                  your style.
                </h1>
              </Reveal>
              <Reveal delay={160}>
                <p className="mt-8 max-w-md text-[15px] leading-relaxed text-stone">
                  Descubra uma seleção de peças que traduzem elegância, autenticidade e estilo.
                </p>
              </Reveal>
              <Reveal delay={240}>
                <div className="mt-10 flex flex-col gap-4 sm:flex-row sm:items-center">
                  <Link href="/produtos" className="btn-ink">
                    Explorar coleção <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} />
                  </Link>
                  <Link
                    href="/sobre"
                    className="link-underline self-start px-1 py-3 text-[11px] uppercase tracking-[0.2em]"
                  >
                    Nossa identidade
                  </Link>
                </div>
              </Reveal>
              <Reveal delay={320}>
                <div className="mt-14 hidden items-center gap-4 lg:flex">
                  <span className="h-px w-14 bg-ink/25" />
                  <p className="text-[10px] uppercase leading-relaxed tracking-[0.2em] text-stone">
                    {list.length} peças selecionadas
                    <br />
                    Envio para todo o Brasil
                  </p>
                </div>
              </Reveal>
            </div>

            <Reveal className="relative" delay={120}>
              <div className="relative h-[68vh] min-h-[420px] overflow-hidden bg-sand/40 lg:h-full">
                <img
                  src={HERO}
                  alt="Campanha SAINT VALLE — homem em polo creme e calça de linho em terraço mediterrâneo"
                  className="h-full w-full object-cover"
                  loading="eager"
                />
              </div>
              <div className="absolute bottom-5 left-5 right-5 flex items-end justify-between gap-4 bg-paper/92 px-5 py-4 backdrop-blur-sm sm:left-8 sm:right-auto sm:max-w-xs">
                <div>
                  <p className="text-[9px] uppercase tracking-[0.22em] text-stone">Campanha</p>
                  <p className="mt-1 font-serif text-lg leading-tight">O verão em tons de areia</p>
                </div>
                <Link href="/produtos" aria-label="Ver a coleção" className="p-1">
                  <ArrowUpRight className="h-4 w-4" strokeWidth={1.25} />
                </Link>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* SELECTION */}
      <section className="border-t border-line">
        <div className="container py-16 lg:py-24">
          <Reveal>
            <SectionHeading
              overline="Curadoria"
              title="The Saint Valle Selection"
              description="As peças que definem a estação — escolhidas por caimento, cor e discrição."
              href="/produtos"
              linkLabel="Ver coleção completa"
            />
          </Reveal>
          <div className="mt-10 lg:mt-14">
            {isLoading ? (
              <div className="grid grid-cols-2 gap-4 lg:grid-cols-4 lg:gap-6">
                {Array.from({ length: 4 }).map((_, i) => (
                  <ProductSkeleton key={i} />
                ))}
              </div>
            ) : (
              <ProductGrid>
                {featured.map((p, i) => (
                  <Reveal key={p.id} delay={i * 70}>
                    <ProductCard product={p} priority={i < 2} />
                  </Reveal>
                ))}
              </ProductGrid>
            )}
          </div>
        </div>
      </section>

      {/* CATEGORIES */}
      <section className="bg-sand/35">
        <div className="container py-16 lg:py-24">
          <Reveal>
            <SectionHeading overline="Explore por categoria" title="Uma seleção para cada ocasião" />
          </Reveal>
          <div className="mt-10 grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
            {CATEGORY_LIST.map((category, i) => {
              const image = CATEGORY_IMAGES[category.slug];
              return (
                <Reveal key={category.slug} delay={i * 60}>
                  <Link href={`/categoria/${category.slug}`} className="group block">
                    <div className="relative aspect-[4/5] overflow-hidden bg-white">
                      {image ? (
                        <img
                          src={image}
                          alt={`Categoria ${category.name}`}
                          loading="lazy"
                          className="h-full w-full object-cover transition-transform duration-[900ms] ease-[cubic-bezier(.22,1,.36,1)] group-hover:scale-[1.04]"
                        />
                      ) : (
                        <div className="h-full w-full bg-white" />
                      )}
                      <span className="absolute left-3 top-3 text-[10px] tracking-[0.2em] text-ink/70">
                        {category.index}
                      </span>
                    </div>
                    <div className="flex items-center justify-between pt-3">
                      <h3 className="font-serif text-xl">{category.name}</h3>
                      <ArrowUpRight className="h-3.5 w-3.5 opacity-40 transition group-hover:opacity-100" />
                    </div>
                    <p className="mt-1 text-[11px] leading-relaxed text-stone">{category.description}</p>
                  </Link>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* BESTSELLERS */}
      <section>
        <div className="container py-16 lg:py-24">
          <Reveal>
            <SectionHeading
              overline="Favoritos da casa"
              title="Mais vendidos"
              description="As peças que saem primeiro, temporada após temporada."
              href="/produtos?sort=bestseller"
              linkLabel="Ver mais vendidos"
            />
          </Reveal>
          <div className="mt-10 lg:mt-14">
            {!isLoading && (
              <ProductGrid>
                {bestsellers.map((p, i) => (
                  <Reveal key={p.id} delay={i * 70}>
                    <ProductCard product={p} />
                  </Reveal>
                ))}
              </ProductGrid>
            )}
          </div>
        </div>
      </section>

      {/* EDITORIAL */}
      <section className="relative bg-ink text-paper">
        <div className="container py-16 lg:py-24">
          <div className="grid items-center gap-10 lg:grid-cols-[1.1fr_1fr] lg:gap-20">
            <Reveal>
              <div className="relative aspect-[16/10] overflow-hidden">
                <img
                  src={EDITORIAL}
                  alt="Editorial SAINT VALLE — camisa branca e blazer azul-marinho"
                  loading="lazy"
                  className="h-full w-full object-cover"
                />
              </div>
            </Reveal>
            <Reveal delay={100}>
              <p className="overline text-paper/50">Manifesto</p>
              <h2 className="mt-4 font-serif text-4xl leading-[1.05] lg:text-5xl">
                A elegância está no que não precisa ser explicado.
              </h2>
              <p className="mt-6 max-w-md text-sm leading-relaxed text-paper/70">
                Sem logotipos gritantes, sem excesso. Peças clássicas, tecidos que envelhecem bem e um
                caimento que faz o trabalho em silêncio. É assim que entendemos moda masculina.
              </p>
              <Link
                href="/sobre"
                className="mt-8 inline-flex items-center gap-2 border-b border-paper/40 pb-1 text-[11px] uppercase tracking-[0.2em] transition hover:border-paper"
              >
                Conheça a Saint Valle <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} />
              </Link>
            </Reveal>
          </div>
        </div>
      </section>

      {/* NEW ARRIVALS */}
      <section>
        <div className="container py-16 lg:py-24">
          <Reveal>
            <SectionHeading
              overline="Acabou de chegar"
              title="Novidades"
              description="Poucas unidades por peça — a seleção muda com a estação."
              href="/produtos?sort=newest"
              linkLabel="Ver novidades"
            />
          </Reveal>
          <div className="mt-10 lg:mt-14">
            {!isLoading && news.length > 0 && (
              <ProductGrid>
                {news.map((p, i) => (
                  <Reveal key={p.id} delay={i * 70}>
                    <ProductCard product={p} />
                  </Reveal>
                ))}
              </ProductGrid>
            )}
          </div>
        </div>
      </section>

      {/* IDENTITY */}
      <section className="border-y border-line bg-paper">
        <div className="container py-16 lg:py-24">
          <div className="grid items-center gap-10 lg:grid-cols-[1fr_1.05fr] lg:gap-20">
            <Reveal>
              <p className="overline text-stone">Nossa identidade</p>
              <h2 className="mt-4 font-serif text-4xl leading-[1.03] lg:text-5xl">
                Uma boutique, não uma vitrine.
              </h2>
              <div className="mt-6 space-y-4 text-sm leading-relaxed text-stone">
                <p>
                  A SAINT VALLE nasceu da vontade de oferecer ao homem brasileiro uma curadoria enxuta:
                  poucas peças, bem escolhidas, que resolvem o guarda-roupa do verão e atravessam estações.
                </p>
                <p>
                  Cada item é conferido um a um — marca, cor, modelo e tamanhos disponíveis — e o atendimento
                  é feito pessoalmente pelo WhatsApp, do primeiro olhar à confirmação do pedido.
                </p>
              </div>
              <Link
                href="/sobre"
                className="mt-8 inline-flex items-center gap-2 border-b border-ink/30 pb-1 text-[11px] uppercase tracking-[0.2em] transition hover:border-ink"
              >
                Ler o manifesto <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} />
              </Link>
            </Reveal>
            <Reveal delay={100}>
              <div className="aspect-[4/3] overflow-hidden bg-sand/40">
                <img
                  src={IDENTITY}
                  alt="Detalhes da curadoria SAINT VALLE — malhas dobradas e mocassins de couro"
                  loading="lazy"
                  className="h-full w-full object-cover"
                />
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* INSTAGRAM */}
      <section>
        <div className="container py-16 lg:py-20">
          <Reveal>
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="overline text-stone">Instagram</p>
                <h2 className="mt-3 font-serif text-3xl lg:text-4xl">@{BRAND.instagramHandle}</h2>
              </div>
              <a
                href={BRAND.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="link-underline inline-flex items-center gap-2 self-start text-[11px] uppercase tracking-[0.2em] sm:self-auto"
              >
                <Instagram className="h-3.5 w-3.5" strokeWidth={1.5} /> Seguir a marca
              </a>
            </div>
          </Reveal>
          <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[list[0], list[1], list[2], list[3]].map((p, i) => (
              <a
                key={i}
                href={BRAND.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group relative aspect-square overflow-hidden bg-sand/40"
              >
                {p?.images[0] && (
                  <img
                    src={p.images[0]}
                    alt=""
                    aria-hidden
                    loading="lazy"
                    className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                  />
                )}
                <span className="absolute inset-0 flex items-center justify-center bg-ink/0 transition group-hover:bg-ink/25">
                  <Instagram className="h-5 w-5 text-white opacity-0 transition group-hover:opacity-100" strokeWidth={1.5} />
                </span>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* WHATSAPP CTA */}
      <section className="container pb-20">
        <Reveal>
          <div className="flex flex-col items-start justify-between gap-6 border border-line bg-white/70 px-6 py-10 sm:flex-row sm:items-center lg:px-12 lg:py-12">
            <div>
              <p className="overline text-stone">Atendimento pessoal</p>
              <h2 className="mt-3 font-serif text-3xl leading-tight lg:text-4xl">
                Dúvida de tamanho? Fale com a gente.
              </h2>
              <p className="mt-2 max-w-xl text-sm text-stone">
                Resposta direta no WhatsApp, de segunda a sexta, das 9h às 18h.
              </p>
            </div>
            <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer" className="btn-ink shrink-0">
              Conversar no WhatsApp <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.5} />
            </a>
          </div>
        </Reveal>
      </section>
    </>
  );
}
