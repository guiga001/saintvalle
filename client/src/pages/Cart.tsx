import { useState } from "react";
import { Link, useLocation } from "wouter";
import { ArrowRight, ArrowUpRight, Check, Minus, Plus, Trash2 } from "lucide-react";
import Seo from "@/components/Seo";
import { useCart } from "@/contexts/CartContext";
import { buildWhatsAppMessage, lineKey, whatsAppLink, type CustomerInfo } from "@/lib/cart";
import { formatCep, formatPrice, installmentLabel } from "@/lib/format";
import { trpc } from "@/lib/trpc";
import { BRAND } from "@shared/shop";

export default function Cart() {
  const { lines, subtotalCents, count, setQuantity, removeLine, clear } = useCart();
  const [, navigate] = useLocation();
  const [customer, setCustomer] = useState<CustomerInfo>({ name: "", cep: "", address: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [sentLink, setSentLink] = useState<string | null>(null);

  const createOrder = trpc.orders.create.useMutation();

  const update = (field: keyof CustomerInfo, value: string) => {
    setCustomer(prev => ({ ...prev, [field]: value }));
    setErrors(prev => ({ ...prev, [field]: "" }));
  };

  const finalize = () => {
    const nextErrors: Record<string, string> = {};
    if (!customer.name.trim()) nextErrors.name = "Informe seu nome.";
    if (customer.cep.replace(/\D/g, "").length !== 8) nextErrors.cep = "Informe um CEP válido (8 dígitos).";
    if (!customer.address.trim()) nextErrors.address = "Informe o endereço de entrega.";
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    const message = buildWhatsAppMessage(lines, customer);
    const link = whatsAppLink(message);

    // Abre o WhatsApp imediatamente (evita bloqueio de pop-up do navegador).
    window.open(link, "_blank", "noopener,noreferrer");
    setSentLink(link);
    clear();

    // Registra o pedido para consulta no painel — o pedido só existe após o envio no WhatsApp.
    createOrder.mutate({
      customerName: customer.name.trim(),
      cep: customer.cep,
      address: customer.address.trim(),
      items: lines.map(l => ({ productId: l.productId, size: l.size, quantity: l.quantity })),
    });
  };

  if (lines.length === 0 && !sentLink) {
    return (
      <>
        <Seo title="Sacola" description="Sua seleção SAINT VALLE." noindex />
        <div className="container flex min-h-[60vh] flex-col items-center justify-center py-20 text-center">
          <p className="overline text-stone">Sacola</p>
          <h1 className="mt-4 font-serif text-4xl sm:text-5xl">Sua seleção está vazia.</h1>
          <p className="mt-4 max-w-md text-sm text-stone">
            Explore a curadoria da estação e monte seu pedido — o atendimento é feito pessoalmente pelo WhatsApp.
          </p>
          <Link href="/produtos" className="btn-ink mt-10">
            Explorar coleção <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} />
          </Link>
        </div>
      </>
    );
  }

  return (
    <>
      <Seo title="Sacola" description="Revise sua seleção e finalize o pedido pelo WhatsApp." noindex />
      <div className="container pb-24 pt-10 lg:pt-16">
        <header>
          <p className="overline text-stone">Checkout</p>
          <h1 className="mt-3 font-serif text-4xl leading-tight sm:text-5xl">Sua sacola</h1>
          <p className="mt-3 max-w-xl text-sm text-stone">
            Revise as peças e os tamanhos. Ao finalizar, abrimos o WhatsApp da {BRAND.name} com o pedido já
            preenchido — você só confirma o envio.
          </p>
        </header>

        {sentLink ? (
          <div className="mt-12 max-w-2xl border border-line bg-white/70 p-8 sm:p-10">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-ink text-white">
              <Check className="h-5 w-5" strokeWidth={1.5} />
            </span>
            <h2 className="mt-5 font-serif text-3xl">Pedido preparado.</h2>
            <p className="mt-3 text-sm leading-relaxed text-stone">
              Abrimos o WhatsApp com a mensagem do seu pedido. Se a janela não abriu, use o botão abaixo. O pedido
              é confirmado pelo atendimento da {BRAND.name} depois que você envia a mensagem — nada é cobrado
              automaticamente.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <a href={sentLink} target="_blank" rel="noopener noreferrer" className="btn-ink">
                Abrir WhatsApp <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.5} />
              </a>
              <button
                type="button"
                className="btn-outline"
                onClick={() => {
                  setSentLink(null);
                  navigate("/produtos");
                }}
              >
                Continuar comprando
              </button>
            </div>
          </div>
        ) : (
          <div className="mt-10 grid gap-12 lg:grid-cols-[1.35fr_1fr] lg:gap-16">
            {/* Itens */}
            <div>
              <ul className="divide-y divide-line border-y border-line">
                {lines.map(line => {
                  const key = lineKey(line);
                  return (
                    <li key={key} className="flex gap-4 py-6 sm:gap-6">
                      <Link href={`/produto/${line.slug}`} className="shrink-0">
                        <img
                          src={line.image}
                          alt={line.name}
                          className="h-32 w-26 bg-white object-cover sm:h-40 sm:w-32"
                          loading="lazy"
                        />
                      </Link>
                      <div className="flex min-w-0 flex-1 flex-col">
                        <div className="flex items-start justify-between gap-4">
                          <div className="min-w-0">
                            <p className="text-[10px] uppercase tracking-[0.18em] text-stone">{line.color}</p>
                            <Link href={`/produto/${line.slug}`}>
                              <h2 className="mt-1 font-serif text-xl leading-tight hover:underline hover:underline-offset-4">
                                {line.name}
                              </h2>
                            </Link>
                            <p className="mt-1 text-xs text-stone">Tamanho {line.size}</p>
                          </div>
                          <button
                            type="button"
                            aria-label={`Remover ${line.name}`}
                            onClick={() => removeLine(key)}
                            className="text-stone transition hover:text-ink"
                          >
                            <Trash2 className="h-4 w-4" strokeWidth={1.25} />
                          </button>
                        </div>

                        <div className="mt-auto flex flex-wrap items-end justify-between gap-4 pt-4">
                          <div className="flex items-center border border-line bg-white/60">
                            <button
                              type="button"
                              aria-label="Diminuir quantidade"
                              onClick={() => setQuantity(key, line.quantity - 1)}
                              className="flex h-9 w-9 items-center justify-center"
                            >
                              <Minus className="h-3 w-3" />
                            </button>
                            <span className="w-8 text-center text-xs price-tabular">{line.quantity}</span>
                            <button
                              type="button"
                              aria-label="Aumentar quantidade"
                              onClick={() => setQuantity(key, line.quantity + 1)}
                              className="flex h-9 w-9 items-center justify-center"
                            >
                              <Plus className="h-3 w-3" />
                            </button>
                          </div>
                          <div className="text-right">
                            <p className="text-[11px] text-stone">{formatPrice(line.priceCents)} cada</p>
                            <p className="font-serif text-xl price-tabular">
                              {formatPrice(line.priceCents * line.quantity)}
                            </p>
                          </div>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>

              <div className="mt-6 flex items-center justify-between">
                <Link href="/produtos" className="text-[11px] uppercase tracking-[0.18em] underline underline-offset-4">
                  Continuar comprando
                </Link>
                <button
                  type="button"
                  onClick={() => clear()}
                  className="text-[11px] uppercase tracking-[0.18em] text-stone hover:text-ink"
                >
                  Esvaziar sacola
                </button>
              </div>
            </div>

            {/* Resumo */}
            <aside className="lg:sticky lg:top-28 lg:self-start">
              <div className="border border-line bg-white/70 p-6 sm:p-8">
                <h2 className="font-serif text-2xl">Resumo do pedido</h2>
                <dl className="mt-6 space-y-3 text-sm">
                  <div className="flex justify-between">
                    <dt className="text-stone">Peças</dt>
                    <dd className="price-tabular">
                      {count} {count === 1 ? "unidade" : "unidades"}
                    </dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-stone">Subtotal</dt>
                    <dd className="price-tabular">{formatPrice(subtotalCents)}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-stone">Frete</dt>
                    <dd className="text-stone">Combinado no atendimento</dd>
                  </div>
                </dl>
                <div className="mt-5 flex items-baseline justify-between border-t border-line pt-5">
                  <span className="text-[11px] uppercase tracking-[0.18em]">Total</span>
                  <span className="font-serif text-3xl price-tabular">{formatPrice(subtotalCents)}</span>
                </div>
                <p className="mt-1 text-right text-[11px] text-stone">{installmentLabel(subtotalCents)}</p>

                <div className="mt-8 space-y-4">
                  <h3 className="overline text-stone">Dados para entrega</h3>
                  <div>
                    <label htmlFor="customer-name" className="text-[11px] uppercase tracking-[0.14em]">
                      Nome completo
                    </label>
                    <input
                      id="customer-name"
                      value={customer.name}
                      onChange={e => update("name", e.target.value)}
                      autoComplete="name"
                      className="mt-1.5 w-full border-b border-ink/25 bg-transparent py-2 text-sm outline-none focus:border-ink"
                    />
                    {errors.name && <p className="mt-1 text-[11px] text-destructive">{errors.name}</p>}
                  </div>
                  <div>
                    <label htmlFor="customer-cep" className="text-[11px] uppercase tracking-[0.14em]">
                      CEP
                    </label>
                    <input
                      id="customer-cep"
                      value={customer.cep}
                      onChange={e => update("cep", formatCep(e.target.value))}
                      inputMode="numeric"
                      autoComplete="postal-code"
                      placeholder="00000-000"
                      className="mt-1.5 w-full border-b border-ink/25 bg-transparent py-2 text-sm outline-none placeholder:text-stone/60 focus:border-ink"
                    />
                    {errors.cep && <p className="mt-1 text-[11px] text-destructive">{errors.cep}</p>}
                  </div>
                  <div>
                    <label htmlFor="customer-address" className="text-[11px] uppercase tracking-[0.14em]">
                      Endereço completo
                    </label>
                    <textarea
                      id="customer-address"
                      value={customer.address}
                      onChange={e => update("address", e.target.value)}
                      rows={3}
                      autoComplete="street-address"
                      placeholder="Rua, número, complemento, bairro e cidade"
                      className="mt-1.5 w-full resize-none border-b border-ink/25 bg-transparent py-2 text-sm outline-none placeholder:text-stone/60 focus:border-ink"
                    />
                    {errors.address && <p className="mt-1 text-[11px] text-destructive">{errors.address}</p>}
                  </div>
                </div>

                <button type="button" onClick={finalize} className="btn-ink mt-8 w-full">
                  Finalizar pedido <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.5} />
                </button>
                <p className="mt-4 text-[11px] leading-relaxed text-stone">
                  O botão abre o WhatsApp com o resumo do pedido. A confirmação, o frete e o pagamento são
                  combinados diretamente com o atendimento.
                </p>
                {createOrder.error && (
                  <p className="mt-2 text-[11px] text-destructive">
                    Não foi possível registrar o pedido no sistema, mas a mensagem do WhatsApp continua válida.
                  </p>
                )}
              </div>
            </aside>
          </div>
        )}
      </div>
    </>
  );
}
