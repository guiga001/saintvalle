import { useMemo, useState } from "react";
import { Link } from "wouter";
import { Loader2, LogOut, Pencil, Plus, ShieldAlert, Trash2, X } from "lucide-react";
import Seo from "@/components/Seo";
import { useAuth } from "@/_core/hooks/useAuth";
import { startLogin } from "@/const";
import { CATEGORY_LABEL, CATEGORY_LIST, type CategorySlug } from "@shared/shop";
import { formatPrice } from "@/lib/format";
import { trpc } from "@/lib/trpc";
import type { ProductDto } from "@/lib/types";

type FormState = {
  id?: number;
  slug: string;
  name: string;
  category: CategorySlug;
  brand: string;
  color: string;
  price: string;
  description: string;
  images: string;
  sizes: string;
  featured: boolean;
  bestseller: boolean;
  isNew: boolean;
  active: boolean;
};

const EMPTY_FORM: FormState = {
  slug: "",
  name: "",
  category: "camisetas",
  brand: "",
  color: "",
  price: "",
  description: "",
  images: "",
  sizes: "",
  featured: false,
  bestseller: false,
  isNew: false,
  active: true,
};

function priceToCents(value: string): number {
  const normalized = value.replace(/\./g, "").replace(",", ".").replace(/[^\d.]/g, "");
  const parsed = Number.parseFloat(normalized);
  return Number.isFinite(parsed) ? Math.round(parsed * 100) : 0;
}

function centsToPriceInput(cents: number): string {
  return (cents / 100).toFixed(2).replace(".", ",");
}

function slugify(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export default function Admin() {
  const { user, loading, logout } = useAuth();
  const [tab, setTab] = useState<"produtos" | "pedidos">("produtos");
  const [form, setForm] = useState<FormState | null>(null);

  const utils = trpc.useUtils();
  const productsQuery = trpc.admin.products.list.useQuery(undefined, {
    enabled: Boolean(user && user.role === "admin"),
  });
  const ordersQuery = trpc.admin.orders.list.useQuery(undefined, {
    enabled: Boolean(user && user.role === "admin") && tab === "pedidos",
  });

  const createProduct = trpc.admin.products.create.useMutation({
    onSuccess: async () => {
      await utils.admin.products.list.invalidate();
      setForm(null);
    },
  });
  const updateProduct = trpc.admin.products.update.useMutation({
    onSuccess: async () => {
      await utils.admin.products.list.invalidate();
      setForm(null);
    },
  });
  const deleteProduct = trpc.admin.products.delete.useMutation({
    onSuccess: async () => {
      await utils.admin.products.list.invalidate();
    },
  });
  const setStatus = trpc.admin.orders.setStatus.useMutation({
    onSuccess: async () => {
      await utils.admin.orders.list.invalidate();
    },
  });

  const products = (productsQuery.data ?? []) as ProductDto[];
  const orders = ordersQuery.data ?? [];

  const stats = useMemo(
    () => ({
      total: products.length,
      active: products.filter(p => p.active).length,
      featured: products.filter(p => p.featured).length,
    }),
    [products],
  );

  if (loading) {
    return (
      <div className="container flex min-h-[60vh] items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin" />
      </div>
    );
  }

  if (!user) {
    return (
      <>
        <Seo title="Painel administrativo" noindex />
        <div className="container flex min-h-[70vh] items-center justify-center py-20">
          <div className="w-full max-w-md border border-line bg-white/70 p-8 text-center sm:p-10">
            <p className="overline text-stone">Painel SAINT VALLE</p>
            <h1 className="mt-3 font-serif text-3xl">Acesso restrito</h1>
            <p className="mt-3 text-sm leading-relaxed text-stone">
              Entre com sua conta Manus para gerenciar o catálogo, as fotos, os tamanhos e os pedidos da loja.
            </p>
            <button type="button" className="btn-ink mt-8 w-full" onClick={() => startLogin()}>
              Entrar no painel
            </button>
          </div>
        </div>
      </>
    );
  }

  if (user.role !== "admin") {
    return (
      <>
        <Seo title="Painel administrativo" noindex />
        <div className="container flex min-h-[70vh] items-center justify-center py-20">
          <div className="w-full max-w-md border border-line bg-white/70 p-8 text-center sm:p-10">
            <ShieldAlert className="mx-auto h-8 w-8" strokeWidth={1.25} />
            <h1 className="mt-4 font-serif text-3xl">Acesso não autorizado</h1>
            <p className="mt-3 text-sm text-stone">
              Esta conta não tem permissão administrativa. Entre com a conta proprietária do projeto.
            </p>
            <div className="mt-8 flex flex-col gap-3">
              <button type="button" className="btn-outline w-full" onClick={() => logout()}>
                Sair e tentar outra conta
              </button>
              <Link href="/" className="text-[11px] uppercase tracking-[0.18em] underline underline-offset-4">
                Voltar para a loja
              </Link>
            </div>
          </div>
        </div>
      </>
    );
  }

  const submitForm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form) return;
    const payload = {
      slug: form.slug || slugify(form.name),
      name: form.name.trim(),
      category: form.category,
      brand: form.brand.trim(),
      color: form.color.trim(),
      priceCents: priceToCents(form.price),
      description: form.description.trim(),
      images: form.images
        .split("\n")
        .map(s => s.trim())
        .filter(Boolean),
      sizes: form.sizes
        .split(",")
        .map(s => s.trim())
        .filter(Boolean),
      supplierUrl: null,
      featured: form.featured,
      bestseller: form.bestseller,
      isNew: form.isNew,
      active: form.active,
      sortOrder: 0,
    };
    if (form.id) updateProduct.mutate({ id: form.id, ...payload });
    else createProduct.mutate(payload);
  };

  return (
    <>
      <Seo title="Painel administrativo" noindex />
      <div className="container pb-24 pt-10 lg:pt-14">
        <header className="flex flex-col gap-4 border-b border-line pb-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="overline text-stone">Administração</p>
            <h1 className="mt-2 font-serif text-4xl">Painel SAINT VALLE</h1>
            <p className="mt-2 text-sm text-stone">
              {user.name || user.email || "Administrador"} · catálogo e pedidos
            </p>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/" className="text-[11px] uppercase tracking-[0.18em] underline underline-offset-4">
              Ver loja
            </Link>
            <button
              type="button"
              onClick={() => logout()}
              className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.18em] text-stone hover:text-ink"
            >
              <LogOut className="h-3.5 w-3.5" /> Sair
            </button>
          </div>
        </header>

        <div className="mt-6 flex gap-6 border-b border-line">
          {(["produtos", "pedidos"] as const).map(t => (
            <button
              key={t}
              type="button"
              onClick={() => setTab(t)}
              className={`-mb-px border-b py-3 text-[11px] uppercase tracking-[0.18em] transition ${
                tab === t ? "border-ink text-ink" : "border-transparent text-stone hover:text-ink"
              }`}
            >
              {t === "produtos" ? "Produtos" : "Pedidos"}
            </button>
          ))}
        </div>

        {tab === "produtos" && (
          <>
            <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
              <p className="text-sm text-stone">
                {stats.total} produtos · {stats.active} ativos · {stats.featured} em destaque
              </p>
              <button type="button" className="btn-ink" onClick={() => setForm({ ...EMPTY_FORM })}>
                <Plus className="h-3.5 w-3.5" /> Novo produto
              </button>
            </div>

            <div className="mt-6 overflow-x-auto border border-line bg-white/60">
              <table className="w-full min-w-[760px] text-left text-sm">
                <thead className="border-b border-line text-[10px] uppercase tracking-[0.16em] text-stone">
                  <tr>
                    <th className="px-4 py-3">Produto</th>
                    <th className="px-4 py-3">Categoria</th>
                    <th className="px-4 py-3">Preço</th>
                    <th className="px-4 py-3">Tamanhos</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {products.map(product => (
                    <tr key={product.id}>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          {product.images[0] ? (
                            <img
                              src={product.images[0]}
                              alt=""
                              aria-hidden
                              className="h-12 w-10 bg-white object-cover"
                              loading="lazy"
                            />
                          ) : (
                            <span className="flex h-12 w-10 items-center justify-center bg-sand/40 px-1 text-center text-[8px] text-stone">
                              Sem foto
                            </span>
                          )}
                          <div>
                            <p className="font-medium">{product.name}</p>
                            <p className="text-[11px] text-stone">
                              {product.brand} · {product.color}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-stone">{CATEGORY_LABEL[product.category]}</td>
                      <td className="px-4 py-3 price-tabular">{formatPrice(product.priceCents)}</td>
                      <td className="px-4 py-3 text-stone">{product.sizes.length ? product.sizes.join(", ") : "A confirmar"}</td>
                      <td className="px-4 py-3">
                        <div className="flex flex-wrap gap-1">
                          <span
                            className={`px-2 py-0.5 text-[9px] uppercase tracking-[0.12em] ${
                              product.active ? "bg-ink text-white" : "bg-sand text-ink"
                            }`}
                          >
                            {product.active ? "Ativo" : "Oculto"}
                          </span>
                          {(!product.images.length || !product.sizes.length) && (
                            <span className="bg-sand px-2 py-0.5 text-[9px] uppercase tracking-[0.12em] text-stone">
                              Dados pendentes
                            </span>
                          )}
                          {product.featured && (
                            <span className="border border-line px-2 py-0.5 text-[9px] uppercase tracking-[0.12em]">
                              Destaque
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-end gap-3">
                          <button
                            type="button"
                            aria-label={`Editar ${product.name}`}
                            onClick={() =>
                              setForm({
                                id: product.id,
                                slug: product.slug,
                                name: product.name,
                                category: product.category,
                                brand: product.brand,
                                color: product.color,
                                price: centsToPriceInput(product.priceCents),
                                description: product.description,
                                images: product.images.join("\n"),
                                sizes: product.sizes.join(", "),
                                featured: product.featured,
                                bestseller: product.bestseller,
                                isNew: product.isNew,
                                active: product.active,
                              })
                            }
                            className="text-stone hover:text-ink"
                          >
                            <Pencil className="h-4 w-4" strokeWidth={1.25} />
                          </button>
                          <button
                            type="button"
                            aria-label={`Remover ${product.name}`}
                            onClick={() => {
                              if (window.confirm(`Remover ${product.name}? Esta ação não pode ser desfeita.`)) {
                                deleteProduct.mutate({ id: product.id });
                              }
                            }}
                            className="text-stone hover:text-destructive"
                          >
                            <Trash2 className="h-4 w-4" strokeWidth={1.25} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}

        {tab === "pedidos" && (
          <div className="mt-6">
            {ordersQuery.isLoading ? (
              <p className="text-sm text-stone">Carregando pedidos…</p>
            ) : orders.length === 0 ? (
              <div className="border border-line bg-white/60 px-8 py-16 text-center">
                <h2 className="font-serif text-2xl">Nenhum pedido registrado ainda.</h2>
                <p className="mt-2 text-sm text-stone">
                  Os pedidos aparecem aqui quando o cliente finaliza a sacola e abre o WhatsApp.
                </p>
              </div>
            ) : (
              <ul className="space-y-4">
                {orders.map(order => {
                  const items = order.items as {
                    name: string;
                    color: string;
                    size: string;
                    quantity: number;
                    unitPriceCents: number;
                    subtotalCents: number;
                  }[];
                  return (
                    <li key={order.id} className="border border-line bg-white/60 p-5">
                      <div className="flex flex-wrap items-start justify-between gap-4">
                        <div>
                          <p className="text-[10px] uppercase tracking-[0.16em] text-stone">
                            Pedido #{order.id} ·{" "}
                            {new Date(order.createdAt).toLocaleString("pt-BR", {
                              dateStyle: "short",
                              timeStyle: "short",
                            })}
                          </p>
                          <p className="mt-1 font-serif text-xl">{order.customerName || "Cliente sem nome"}</p>
                          <p className="text-xs text-stone">
                            {order.cep || "CEP não informado"} · {order.address || "Endereço não informado"}
                          </p>
                        </div>
                        <div className="flex items-center gap-4">
                          <div className="text-right">
                            <p className="text-[10px] uppercase tracking-[0.16em] text-stone">
                              {order.itemCount} {order.itemCount === 1 ? "peça" : "peças"}
                            </p>
                            <p className="font-serif text-xl price-tabular">{formatPrice(order.totalCents)}</p>
                          </div>
                          <select
                            value={order.status}
                            onChange={e =>
                              setStatus.mutate({ id: order.id, status: e.target.value as "novo" | "em_atendimento" | "concluido" })
                            }
                            className="border border-line bg-paper px-2 py-1.5 text-[10px] uppercase tracking-[0.12em]"
                          >
                            <option value="novo">Novo</option>
                            <option value="em_atendimento">Em atendimento</option>
                            <option value="concluido">Concluído</option>
                          </select>
                        </div>
                      </div>
                      <ul className="mt-4 divide-y divide-line border-t border-line text-sm">
                        {items.map((item, i) => (
                          <li key={i} className="flex justify-between gap-4 py-2 text-stone">
                            <span>
                              {item.quantity}× {item.name} · {item.color} · {item.size}
                            </span>
                            <span className="price-tabular">{formatPrice(item.subtotalCents)}</span>
                          </li>
                        ))}
                      </ul>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        )}
      </div>

      {form && (
        <div className="fixed inset-0 z-[80] overflow-y-auto bg-ink/50 p-4 sm:p-8">
          <div className="mx-auto max-w-3xl bg-paper p-6 sm:p-8">
            <div className="flex items-center justify-between border-b border-line pb-4">
              <h2 className="font-serif text-2xl">{form.id ? "Editar produto" : "Novo produto"}</h2>
              <button type="button" aria-label="Fechar" onClick={() => setForm(null)}>
                <X className="h-5 w-5" strokeWidth={1.25} />
              </button>
            </div>

            <form onSubmit={submitForm} className="mt-6 grid gap-5 sm:grid-cols-2">
              <Field label="Nome" className="sm:col-span-2">
                <input
                  required
                  value={form.name}
                  onChange={e =>
                    setForm(prev =>
                      prev ? { ...prev, name: e.target.value, slug: prev.id ? prev.slug : slugify(e.target.value) } : prev,
                    )
                  }
                  className="input-line"
                />
              </Field>
              <Field label="Slug (URL)">
                <input
                  required
                  value={form.slug}
                  onChange={e => setForm(prev => (prev ? { ...prev, slug: slugify(e.target.value) } : prev))}
                  className="input-line"
                />
              </Field>
              <Field label="Categoria">
                <select
                  value={form.category}
                  onChange={e => setForm(prev => (prev ? { ...prev, category: e.target.value as CategorySlug } : prev))}
                  className="input-line"
                >
                  {CATEGORY_LIST.map(c => (
                    <option key={c.slug} value={c.slug}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Marca">
                <input
                  required
                  value={form.brand}
                  onChange={e => setForm(prev => (prev ? { ...prev, brand: e.target.value } : prev))}
                  className="input-line"
                />
              </Field>
              <Field label="Cor">
                <input
                  required
                  value={form.color}
                  onChange={e => setForm(prev => (prev ? { ...prev, color: e.target.value } : prev))}
                  className="input-line"
                />
              </Field>
              <Field label="Preço (R$)">
                <input
                  required
                  value={form.price}
                  onChange={e => setForm(prev => (prev ? { ...prev, price: e.target.value } : prev))}
                  placeholder="159,90"
                  className="input-line"
                />
              </Field>
              <Field label="Tamanhos (separados por vírgula)">
                <input
                  required
                  value={form.sizes}
                  onChange={e => setForm(prev => (prev ? { ...prev, sizes: e.target.value } : prev))}
                  placeholder="P, M, G, GG"
                  className="input-line"
                />
              </Field>
              <Field label="Descrição" className="sm:col-span-2">
                <textarea
                  required
                  rows={4}
                  value={form.description}
                  onChange={e => setForm(prev => (prev ? { ...prev, description: e.target.value } : prev))}
                  className="input-line resize-none"
                />
              </Field>
              <Field label="Imagens (uma URL por linha)" className="sm:col-span-2">
                <textarea
                  required
                  rows={4}
                  value={form.images}
                  onChange={e => setForm(prev => (prev ? { ...prev, images: e.target.value } : prev))}
                  className="input-line resize-none"
                />
              </Field>

              <div className="flex flex-wrap gap-6 sm:col-span-2">
                {(
                  [
                    ["featured", "Destaque"],
                    ["bestseller", "Mais vendido"],
                    ["isNew", "Novidade"],
                    ["active", "Ativo na loja"],
                  ] as const
                ).map(([key, label]) => (
                  <label key={key} className="flex items-center gap-2 text-[11px] uppercase tracking-[0.14em]">
                    <input
                      type="checkbox"
                      checked={form[key]}
                      onChange={e => setForm(prev => (prev ? { ...prev, [key]: e.target.checked } : prev))}
                      className="h-4 w-4 accent-ink"
                    />
                    {label}
                  </label>
                ))}
              </div>

              {(createProduct.error || updateProduct.error) && (
                <p className="text-sm text-destructive sm:col-span-2">
                  Não foi possível salvar. Verifique os campos e tente novamente.
                </p>
              )}

              <div className="flex justify-end gap-3 border-t border-line pt-5 sm:col-span-2">
                <button type="button" className="btn-outline" onClick={() => setForm(null)}>
                  Cancelar
                </button>
                <button type="submit" className="btn-ink" disabled={createProduct.isPending || updateProduct.isPending}>
                  {createProduct.isPending || updateProduct.isPending ? "Salvando…" : "Salvar produto"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}

function Field({ label, children, className = "" }: { label: string; children: React.ReactNode; className?: string }) {
  return (
    <label className={`block ${className}`}>
      <span className="text-[10px] uppercase tracking-[0.16em] text-stone">{label}</span>
      <div className="mt-1.5">{children}</div>
    </label>
  );
}
