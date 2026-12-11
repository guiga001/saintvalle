import { useEffect, useMemo, useState } from "react";
import { useLocation, useSearch } from "wouter";
import { ChevronDown, SlidersHorizontal, X } from "lucide-react";
import ProductCard from "./ProductCard";
import { ProductGrid, Reveal } from "./Section";
import { CATEGORY_LIST, type CategorySlug } from "@shared/shop";
import { trpc } from "@/lib/trpc";
import type { ProductDto } from "@/lib/types";
import { getFallbackBrands, getFallbackProducts } from "@/lib/catalogFallback";

type SortValue = "featured" | "bestseller" | "price-asc" | "price-desc" | "newest" | "name";

const SORT_OPTIONS: { value: SortValue; label: string }[] = [
  { value: "featured", label: "Seleção da casa" },
  { value: "bestseller", label: "Mais vendidos" },
  { value: "newest", label: "Novidades" },
  { value: "price-asc", label: "Menor preço" },
  { value: "price-desc", label: "Maior preço" },
  { value: "name", label: "Nome (A–Z)" },
];

const PRICE_OPTIONS = [
  { value: "", label: "Todos os preços" },
  { value: "0-15000", label: "Até R$ 150" },
  { value: "15000-25000", label: "R$ 150 – R$ 250" },
  { value: "25000-9999999", label: "Acima de R$ 250" },
];

type Props = {
  category?: CategorySlug;
  title: string;
  overline: string;
  description: string;
};

export default function CatalogView({ category, title, overline, description }: Props) {
  const search = useSearch();
  const [, navigate] = useLocation();
  const params = useMemo(() => new URLSearchParams(search), [search]);

  const [query, setQuery] = useState(params.get("q") ?? "");
  const [brand, setBrand] = useState(params.get("marca") ?? "");
  const [price, setPrice] = useState(params.get("preco") ?? "");
  const [sort, setSort] = useState<SortValue>((params.get("sort") as SortValue) ?? "featured");
  const [filtersOpen, setFiltersOpen] = useState(false);

  useEffect(() => {
    setQuery(params.get("q") ?? "");
    setBrand(params.get("marca") ?? "");
    setPrice(params.get("preco") ?? "");
    setSort((params.get("sort") as SortValue) ?? "featured");
  }, [params]);

  useEffect(() => {
    const t = setTimeout(() => {
      const next = new URLSearchParams(search);
      if (query.trim()) next.set("q", query.trim());
      else next.delete("q");
      if (brand) next.set("marca", brand);
      else next.delete("marca");
      if (price) next.set("preco", price);
      else next.delete("preco");
      if (sort !== "featured") next.set("sort", sort);
      else next.delete("sort");
      const qs = next.toString();
      if (qs !== search.replace(/^\?/, "")) {
        navigate(`${window.location.pathname}${qs ? `?${qs}` : ""}`, { replace: true });
      }
    }, 250);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query, brand, price, sort]);

  const { data, isLoading } = trpc.catalog.list.useQuery({
    q: query.trim() || undefined,
    category,
    brand: brand || undefined,
    sort: sort === "bestseller" ? "featured" : sort,
  });
  const { data: brands } = trpc.catalog.brands.useQuery({ category });

  const products = useMemo(() => {
    let list = data?.length
      ? (data as ProductDto[])
      : getFallbackProducts({ q: query.trim() || undefined, category, brand: brand || undefined, sort: sort === "bestseller" ? "featured" : sort });
    if (sort === "bestseller") list = list.filter(p => p.bestseller);
    if (price) {
      const [min, max] = price.split("-").map(Number);
      list = list.filter(p => p.priceCents >= min && p.priceCents <= max);
    }
    return list;
  }, [data, query, category, brand, sort, price]);

  const visibleBrands = brands?.length ? brands : getFallbackBrands(category);

  const activeFilters = [brand, price].filter(Boolean).length;
  const clearAll = () => {
    setQuery("");
    setBrand("");
    setPrice("");
    setSort("featured");
  };

  const FilterPanel = (
    <div className="space-y-8">
      {!category && (
        <div>
          <h3 className="overline text-stone">Categoria</h3>
          <ul className="mt-4 space-y-2.5 text-sm">
            <li>
              <button
                type="button"
                onClick={() => navigate("/produtos")}
                className="text-left hover:underline hover:underline-offset-4"
              >
                Todas as peças
              </button>
            </li>
            {CATEGORY_LIST.map(c => (
              <li key={c.slug}>
                <button
                  type="button"
                  onClick={() => navigate(`/categoria/${c.slug}`)}
                  className="text-left hover:underline hover:underline-offset-4"
                >
                  {c.name}
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div>
        <h3 className="overline text-stone">Marca</h3>
        <ul className="mt-4 space-y-2.5 text-sm">
          <li>
            <button
              type="button"
              onClick={() => setBrand("")}
              className={`text-left hover:underline hover:underline-offset-4 ${brand === "" ? "font-medium" : ""}`}
            >
              Todas as marcas
            </button>
          </li>
          {visibleBrands.map(b => (
            <li key={b.brand}>
              <button
                type="button"
                onClick={() => setBrand(b.brand)}
                className={`text-left hover:underline hover:underline-offset-4 ${brand === b.brand ? "font-medium" : ""}`}
              >
                {b.brand} <span className="text-stone">({b.count})</span>
              </button>
            </li>
          ))}
        </ul>
      </div>

      <div>
        <h3 className="overline text-stone">Preço</h3>
        <ul className="mt-4 space-y-2.5 text-sm">
          {PRICE_OPTIONS.map(option => (
            <li key={option.value}>
              <button
                type="button"
                onClick={() => setPrice(option.value)}
                className={`text-left hover:underline hover:underline-offset-4 ${
                  price === option.value ? "font-medium" : ""
                }`}
              >
                {option.label}
              </button>
            </li>
          ))}
        </ul>
      </div>

      {activeFilters > 0 && (
        <button
          type="button"
          onClick={() => {
            setBrand("");
            setPrice("");
          }}
          className="text-[11px] uppercase tracking-[0.18em] underline underline-offset-4"
        >
          Limpar filtros
        </button>
      )}
    </div>
  );

  return (
    <div className="container pb-20 pt-10 lg:pt-16">
      <header className="max-w-3xl">
        <p className="overline text-stone">{overline}</p>
        <h1 className="mt-3 font-serif text-[2.6rem] leading-[1.02] sm:text-5xl lg:text-6xl">{title}</h1>
        <p className="mt-5 max-w-xl text-sm leading-relaxed text-stone">{description}</p>
      </header>

      <div className="mt-10 flex flex-col gap-4 border-y border-line py-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-1 items-center gap-3">
          <label htmlFor="catalog-search" className="sr-only">
            Buscar por nome
          </label>
          <input
            id="catalog-search"
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Buscar por nome, marca ou cor"
            className="w-full max-w-sm border-b border-ink/20 bg-transparent py-2 text-sm outline-none placeholder:text-stone/70 focus:border-ink"
          />
          {query && (
            <button type="button" aria-label="Limpar busca" onClick={() => setQuery("")}>
              <X className="h-4 w-4 text-stone" />
            </button>
          )}
        </div>

        <div className="flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => setFiltersOpen(true)}
            className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.18em] lg:hidden"
          >
            <SlidersHorizontal className="h-4 w-4" strokeWidth={1.5} />
            Filtros {activeFilters > 0 && `(${activeFilters})`}
          </button>

          <div className="flex items-center gap-3">
            <span className="hidden text-[11px] uppercase tracking-[0.18em] text-stone sm:inline">
              {products.length} {products.length === 1 ? "peça" : "peças"}
            </span>
            <div className="relative">
              <label htmlFor="sort" className="sr-only">
                Ordenar
              </label>
              <select
                id="sort"
                value={sort}
                onChange={e => setSort(e.target.value as SortValue)}
                className="appearance-none border-b border-ink/20 bg-transparent py-2 pl-1 pr-7 text-[11px] uppercase tracking-[0.16em] outline-none focus:border-ink"
              >
                {SORT_OPTIONS.map(o => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute right-0 top-1/2 h-3.5 w-3.5 -translate-y-1/2" />
            </div>
          </div>
        </div>
      </div>

      <div className="mt-10 grid gap-10 lg:grid-cols-[220px_1fr] lg:gap-14">
        <aside className="hidden lg:block">
          <div className="sticky top-28">{FilterPanel}</div>
        </aside>

        <div>
          {isLoading ? (
            <div className="grid grid-cols-2 gap-x-4 gap-y-10 lg:grid-cols-3 lg:gap-x-6">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="animate-pulse">
                  <div className="aspect-[3/4] bg-sand/50" />
                  <div className="mt-4 h-3 w-24 bg-sand/60" />
                </div>
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="border border-line bg-white/60 px-8 py-16 text-center">
              <h2 className="font-serif text-3xl">Nenhuma peça encontrada.</h2>
              <p className="mx-auto mt-3 max-w-sm text-sm text-stone">
                Ajuste a busca ou os filtros para ver outras peças da coleção.
              </p>
              <button type="button" onClick={clearAll} className="btn-outline mt-8">
                Limpar filtros
              </button>
            </div>
          ) : (
            <ProductGrid className="lg:grid-cols-3">
              {products.map((p, i) => (
                <Reveal key={p.id} delay={Math.min(i, 6) * 50}>
                  <ProductCard product={p} priority={i < 3} />
                </Reveal>
              ))}
            </ProductGrid>
          )}
        </div>
      </div>

      {filtersOpen && (
        <div className="fixed inset-0 z-[65] lg:hidden" role="dialog" aria-modal="true" aria-label="Filtros">
          <button
            type="button"
            aria-label="Fechar filtros"
            className="absolute inset-0 bg-ink/40"
            onClick={() => setFiltersOpen(false)}
          />
          <div className="absolute bottom-0 left-0 right-0 max-h-[85vh] overflow-y-auto bg-paper px-6 pb-8 pt-5">
            <div className="flex items-center justify-between border-b border-line pb-4">
              <h2 className="font-serif text-2xl">Filtros</h2>
              <button type="button" aria-label="Fechar filtros" onClick={() => setFiltersOpen(false)}>
                <X className="h-5 w-5" strokeWidth={1.25} />
              </button>
            </div>
            <div className="pt-6">{FilterPanel}</div>
            <button type="button" className="btn-ink mt-8 w-full" onClick={() => setFiltersOpen(false)}>
              Ver {products.length} {products.length === 1 ? "peça" : "peças"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
