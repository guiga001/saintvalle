import { Link } from "wouter";
import { formatPrice } from "@/lib/format";
import type { ProductDto } from "@/lib/types";

type Props = {
  product: ProductDto;
  priority?: boolean;
  compact?: boolean;
};

export default function ProductCard({ product, priority = false, compact = false }: Props) {
  const [first, second] = product.images;

  return (
    <article className="group relative">
      <Link href={`/produto/${product.slug}`} className="block">
        <div className="relative overflow-hidden bg-white">
          <div className={compact ? "aspect-[4/5]" : "aspect-[3/4]"}>
            {first ? (
              <img
                src={first}
                alt={`${product.name} — ${product.color}`}
                loading={priority ? "eager" : "lazy"}
                decoding="async"
                className="absolute inset-0 h-full w-full object-cover transition-transform duration-[900ms] ease-[cubic-bezier(.22,1,.36,1)] group-hover:scale-[1.035]"
              />
            ) : (
              <div className="absolute inset-0 flex items-center justify-center bg-sand/40 px-4 text-center text-xs text-stone">
                Imagem original pendente de confirmação
              </div>
            )}
            {second && (
              <img
                src={second}
                alt=""
                aria-hidden
                loading="lazy"
                decoding="async"
                className="absolute inset-0 h-full w-full object-cover opacity-0 transition-opacity duration-500 group-hover:opacity-100"
              />
            )}
          </div>

          <div className="pointer-events-none absolute inset-x-0 bottom-0 translate-y-2 bg-gradient-to-t from-ink/45 to-transparent p-4 opacity-0 transition-all duration-500 group-hover:translate-y-0 group-hover:opacity-100 max-sm:hidden">
            <span className="inline-flex items-center bg-paper px-4 py-2.5 text-[10px] font-medium uppercase tracking-[0.2em] text-ink">
              Visualizar peça
            </span>
          </div>

          {product.isNew && (
            <span className="absolute left-3 top-3 bg-paper px-2 py-1 text-[9px] uppercase tracking-[0.18em] text-ink">
              Novo
            </span>
          )}
        </div>

        <div className="pt-4">
          <div className="hidden items-baseline justify-between gap-3 sm:flex">
            <p className="min-w-0 truncate text-[9px] uppercase tracking-[0.22em] text-stone">{product.brand}</p>
            <p className="price-tabular whitespace-nowrap text-sm">{formatPrice(product.priceCents)}</p>
          </div>
          <p className="text-[9px] uppercase tracking-[0.16em] text-stone sm:hidden">{product.brand}</p>
          <h3 className="mt-1 font-serif text-lg leading-snug sm:text-xl">{product.name}</h3>
          <div className="mt-1 flex items-baseline justify-between gap-3">
            <p className="text-[11px] text-stone">{product.color}</p>
            <p className="price-tabular whitespace-nowrap text-sm sm:hidden">{formatPrice(product.priceCents)}</p>
          </div>
        </div>
      </Link>
    </article>
  );
}
