import { useEffect } from "react";
import { Link, useLocation } from "wouter";
import { Minus, Plus, X } from "lucide-react";
import { useCart } from "@/contexts/CartContext";
import { lineKey } from "@/lib/cart";
import { formatPrice } from "@/lib/format";

export default function CartDrawer() {
  const { lines, isOpen, closeCart, setQuantity, removeLine, subtotalCents, count } = useCart();
  const [location, navigate] = useLocation();

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeCart();
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [isOpen, closeCart]);

  useEffect(() => {
    closeCart();
  }, [location, closeCart]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[70]" role="dialog" aria-modal="true" aria-label="Sacola de compras">
      <button
        type="button"
        aria-label="Fechar sacola"
        className="absolute inset-0 bg-ink/40 backdrop-blur-[2px]"
        onClick={closeCart}
      />
      <aside className="absolute right-0 top-0 flex h-full w-full max-w-[440px] flex-col bg-paper shadow-2xl">
        <div className="flex items-center justify-between border-b border-line px-6 py-5">
          <div>
            <p className="overline text-stone">Sua seleção</p>
            <h2 className="mt-1 font-serif text-2xl">Sacola</h2>
          </div>
          <button type="button" aria-label="Fechar sacola" onClick={closeCart} className="p-2">
            <X className="h-5 w-5" strokeWidth={1.25} />
          </button>
        </div>

        {lines.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center px-8 text-center">
            <p className="font-serif text-3xl leading-tight">Sua sacola está vazia.</p>
            <p className="mt-3 text-sm text-stone">
              Comece pela curadoria de peças que selecionamos para a estação.
            </p>
            <Link href="/produtos" className="btn-ink mt-8 w-full" onClick={closeCart}>
              Explorar coleção
            </Link>
          </div>
        ) : (
          <>
            <div className="flex-1 overflow-y-auto px-6">
              <ul className="divide-y divide-line">
                {lines.map(line => {
                  const key = lineKey(line);
                  return (
                    <li key={key} className="flex gap-4 py-5">
                      <Link href={`/produto/${line.slug}`} className="shrink-0" onClick={closeCart}>
                        <img
                          src={line.image}
                          alt={line.name}
                          className="h-28 w-24 bg-white object-cover"
                          loading="lazy"
                        />
                      </Link>
                      <div className="flex min-w-0 flex-1 flex-col">
                        <div className="flex items-start justify-between gap-3">
                          <Link href={`/produto/${line.slug}`} onClick={closeCart} className="min-w-0">
                            <p className="truncate text-[10px] uppercase tracking-[0.18em] text-stone">
                              {line.color}
                            </p>
                            <h3 className="mt-0.5 truncate font-serif text-lg leading-tight">{line.name}</h3>
                          </Link>
                          <button
                            type="button"
                            aria-label={`Remover ${line.name}`}
                            onClick={() => removeLine(key)}
                            className="text-stone transition hover:text-ink"
                          >
                            <X className="h-4 w-4" strokeWidth={1.25} />
                          </button>
                        </div>
                        <p className="mt-1 text-xs text-stone">Tamanho {line.size}</p>
                        <div className="mt-auto flex items-end justify-between pt-3">
                          <div className="flex items-center border border-line">
                            <button
                              type="button"
                              aria-label="Diminuir quantidade"
                              onClick={() => setQuantity(key, line.quantity - 1)}
                              className="flex h-8 w-8 items-center justify-center"
                            >
                              <Minus className="h-3 w-3" />
                            </button>
                            <span className="w-7 text-center text-xs price-tabular">{line.quantity}</span>
                            <button
                              type="button"
                              aria-label="Aumentar quantidade"
                              onClick={() => setQuantity(key, line.quantity + 1)}
                              className="flex h-8 w-8 items-center justify-center"
                            >
                              <Plus className="h-3 w-3" />
                            </button>
                          </div>
                          <span className="price-tabular text-sm">
                            {formatPrice(line.priceCents * line.quantity)}
                          </span>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>

            <div className="border-t border-line bg-paper px-6 py-6">
              <div className="flex items-baseline justify-between">
                <span className="text-[11px] uppercase tracking-[0.2em] text-stone">
                  Subtotal · {count} {count === 1 ? "item" : "itens"}
                </span>
                <span className="font-serif text-2xl price-tabular">{formatPrice(subtotalCents)}</span>
              </div>
              <p className="mt-2 text-xs text-stone">
                O frete é combinado no atendimento pelo WhatsApp, depois da confirmação do pedido.
              </p>
              <button
                type="button"
                className="btn-ink mt-5 w-full"
                onClick={() => {
                  closeCart();
                  navigate("/sacola");
                }}
              >
                Finalizar pedido
              </button>
              <button
                type="button"
                onClick={closeCart}
                className="mt-3 w-full text-center text-[11px] uppercase tracking-[0.2em] text-stone underline-offset-4 hover:text-ink hover:underline"
              >
                Continuar comprando
              </button>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}
