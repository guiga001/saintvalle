import { useState } from "react";
import { Link } from "wouter";
import { ArrowUpRight, Instagram } from "lucide-react";
import { BRAND, CATEGORY_LIST, WHATSAPP_URL } from "@shared/shop";
import { trpc } from "@/lib/trpc";
import Wordmark from "./Wordmark";

export default function Footer() {
  const [email, setEmail] = useState("");
  const [done, setDone] = useState(false);
  const subscribe = trpc.newsletter.subscribe.useMutation({
    onSuccess: () => {
      setDone(true);
      setEmail("");
    },
  });

  return (
    <footer className="mt-24 border-t border-line bg-paper">
      <div className="container">
        <div className="grid gap-12 py-16 lg:grid-cols-[1.2fr_1fr_1fr_1fr] lg:gap-10 lg:py-20">
          <div>
            <Wordmark className="text-[17px]" withRules />
            <p className="mt-6 max-w-xs text-sm leading-relaxed text-stone">
              Moda masculina premium, selecionada peça a peça. Um guarda-roupa que fala baixo — e diz muito.
            </p>
            <a
              href={BRAND.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-6 inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.2em]"
            >
              <Instagram className="h-4 w-4" strokeWidth={1.25} /> @{BRAND.instagramHandle}
            </a>
          </div>

          <div>
            <h3 className="overline text-stone">Categorias</h3>
            <ul className="mt-5 space-y-3 text-sm">
              <li>
                <Link href="/produtos" className="link-underline">
                  Todos os produtos
                </Link>
              </li>
              {CATEGORY_LIST.map(c => (
                <li key={c.slug}>
                  <Link href={`/categoria/${c.slug}`} className="link-underline">
                    {c.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="overline text-stone">Atendimento</h3>
            <ul className="mt-5 space-y-3 text-sm">
              <li>
                <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer" className="link-underline">
                  WhatsApp {BRAND.whatsappDisplay}
                </a>
              </li>
              <li>
                <a href={`mailto:${BRAND.email}`} className="link-underline">
                  {BRAND.email}
                </a>
              </li>
              <li className="text-stone">{BRAND.city}</li>
              <li className="text-stone">Segunda a sábado, 9h às 18h</li>
              <li>
                <Link href="/sobre" className="link-underline">
                  Nossa identidade
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="overline text-stone">Políticas</h3>
            <ul className="mt-5 space-y-3 text-sm">
              <li>
                <Link href="/politicas#trocas" className="link-underline">
                  Trocas e devoluções
                </Link>
              </li>
              <li>
                <Link href="/politicas#entrega" className="link-underline">
                  Envio e prazos
                </Link>
              </li>
              <li>
                <Link href="/politicas#privacidade" className="link-underline">
                  Privacidade
                </Link>
              </li>
              <li>
                <Link href="/politicas#pedidos" className="link-underline">
                  Como funciona o pedido
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-line py-10">
          <div className="grid gap-6 lg:grid-cols-[1fr_1.1fr] lg:items-center">
            <div>
              <p className="font-serif text-2xl">Receba a próxima seleção</p>
              <p className="mt-1 text-sm text-stone">
                Lançamentos e peças em poucas unidades, direto no seu e-mail.
              </p>
            </div>
            <form
              className="flex flex-col gap-3 sm:flex-row"
              onSubmit={e => {
                e.preventDefault();
                if (!email.trim()) return;
                subscribe.mutate({ email: email.trim() });
              }}
            >
              <label htmlFor="newsletter-email" className="sr-only">
                Seu e-mail
              </label>
              <input
                id="newsletter-email"
                type="email"
                required
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="Seu melhor e-mail"
                className="flex-1 border-b border-ink/30 bg-transparent px-1 py-3 text-sm outline-none placeholder:text-stone/70 focus:border-ink"
              />
              <button type="submit" className="btn-ink" disabled={subscribe.isPending}>
                {subscribe.isPending ? "Enviando…" : "Assinar"}
                <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.5} />
              </button>
            </form>
          </div>
          {done && <p className="mt-3 text-sm text-ink">Pronto — você está na lista.</p>}
          {subscribe.error && (
            <p className="mt-3 text-sm text-destructive">Não foi possível assinar agora. Tente novamente.</p>
          )}
        </div>

        <div className="flex flex-col gap-3 border-t border-line py-8 text-[10px] uppercase tracking-[0.16em] text-stone sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} {BRAND.name}. Todos os direitos reservados.
          </p>
          <p>{BRAND.city}</p>
        </div>
      </div>
    </footer>
  );
}
