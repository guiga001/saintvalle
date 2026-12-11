import { useEffect, useMemo, useRef, useState } from "react";
import { useLocation } from "wouter";
import { X, ArrowRight } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { formatPrice } from "@/lib/format";
import { getFallbackProducts } from "@/lib/catalogFallback";

export default function SearchPanel({ onClose }: { onClose: () => void }) {
  const [term, setTerm] = useState("");
  const [debounced, setDebounced] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const [, navigate] = useLocation();

  useEffect(() => {
    inputRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [onClose]);

  useEffect(() => {
    const t = setTimeout(() => setDebounced(term.trim()), 220);
    return () => clearTimeout(t);
  }, [term]);

  const { data, isFetching } = trpc.catalog.list.useQuery(
    { q: debounced || undefined, limit: 6 },
    { enabled: debounced.length >= 2 },
  );

  const results = useMemo(() => {
    if (debounced.length < 2) return [];
    return data?.length ? data : getFallbackProducts({ q: debounced, limit: 6 });
  }, [data, debounced]);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = term.trim();
    if (!q) return;
    navigate(`/produtos?q=${encodeURIComponent(q)}`);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[60] flex flex-col bg-paper/98 backdrop-blur-sm">
      <div className="border-b border-line">
        <div className="container flex h-16 items-center justify-between lg:h-20">
          <span className="overline text-stone">Pesquisar</span>
          <button type="button" aria-label="Fechar pesquisa" onClick={onClose} className="p-2">
            <X className="h-5 w-5" strokeWidth={1.25} />
          </button>
        </div>
      </div>

      <div className="container pt-10 lg:pt-16">
        <form onSubmit={submit} className="mx-auto max-w-3xl">
          <label htmlFor="search-input" className="sr-only">
            Pesquisar produtos
          </label>
          <input
            ref={inputRef}
            id="search-input"
            value={term}
            onChange={e => setTerm(e.target.value)}
            placeholder="O que você procura?"
            className="w-full border-b border-ink/30 bg-transparent pb-4 font-serif text-3xl outline-none placeholder:text-stone/60 focus:border-ink sm:text-4xl lg:text-5xl"
          />
        </form>

        <div className="mx-auto mt-10 max-w-3xl pb-16">
          {debounced.length < 2 && (
            <p className="text-sm text-stone">
              Digite ao menos duas letras — por exemplo “boné”, “camiseta branca” ou “Tommy”.
            </p>
          )}
          {debounced.length >= 2 && (
            <>
              {isFetching && <p className="text-sm text-stone">Buscando…</p>}
              {!isFetching && results.length === 0 && (
                <p className="text-sm text-stone">
                  Nada encontrado para “{debounced}”. Tente o nome da marca ou da peça.
                </p>
              )}
              <ul className="divide-y divide-line border-y border-line">
                {results.map(product => (
                  <li key={product.id}>
                    <button
                      type="button"
                      onClick={() => {
                        navigate(`/produto/${product.slug}`);
                        onClose();
                      }}
                      className="group flex w-full items-center gap-5 py-4 text-left"
                    >
                      {product.images[0] ? (
                        <img
                          src={product.images[0]}
                          alt={product.name}
                          className="h-16 w-14 shrink-0 bg-white object-cover"
                          loading="lazy"
                        />
                      ) : (
                        <span className="flex h-16 w-14 shrink-0 items-center justify-center bg-sand/40 px-1 text-center text-[8px] uppercase tracking-wider text-stone">
                          Foto pendente
                        </span>
                      )}
                      <span className="flex-1">
                        <span className="block text-[10px] uppercase tracking-[0.2em] text-stone">{product.brand}</span>
                        <span className="mt-0.5 block font-serif text-xl leading-tight">{product.name}</span>
                      </span>
                      <span className="price-tabular text-sm">{formatPrice(product.priceCents)}</span>
                      <ArrowRight className="h-4 w-4 -translate-x-1 opacity-0 transition group-hover:translate-x-0 group-hover:opacity-100" />
                    </button>
                  </li>
                ))}
              </ul>
              {results.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    navigate(`/produtos?q=${encodeURIComponent(debounced)}`);
                    onClose();
                  }}
                  className="mt-6 text-[11px] uppercase tracking-[0.2em] underline underline-offset-4"
                >
                  Ver todos os resultados
                </button>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
