import { useEffect, useState } from "react";
import { Link, useLocation } from "wouter";
import { Menu, Search, ShoppingBag, X, ArrowUpRight } from "lucide-react";
import { BRAND, CATEGORY_LIST, WHATSAPP_URL } from "@shared/shop";
import { useCart } from "@/contexts/CartContext";
import SearchPanel from "./SearchPanel";
import MobileMenu from "./MobileMenu";
import Wordmark from "./Wordmark";

const NAV = [
  { label: "Início", href: "/" },
  { label: "Todos os produtos", href: "/produtos" },
  ...CATEGORY_LIST.map(c => ({ label: c.name, href: `/categoria/${c.slug}` })),
];

export default function Header() {
  const [location] = useLocation();
  const { count, openCart } = useCart();
  const [searchOpen, setSearchOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
    setSearchOpen(false);
  }, [location]);

  return (
    <>
      <div className="bg-ink text-white">
        <div className="container flex h-9 items-center justify-between text-[10px] uppercase tracking-[0.18em]">
          <p className="hidden sm:block">Envio para todo o Brasil</p>
          <p className="sm:hidden">Envio nacional</p>
          <a
            href={WHATSAPP_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 text-white/80 transition hover:text-white"
          >
            Atendimento pelo WhatsApp
            <ArrowUpRight className="h-3 w-3" strokeWidth={1.5} />
          </a>
        </div>
      </div>

      <header
        className={`sticky top-0 z-40 border-b bg-paper/95 backdrop-blur transition-shadow duration-300 ${
          scrolled ? "border-line shadow-[0_1px_20px_rgba(17,17,17,0.06)]" : "border-transparent"
        }`}
      >
        <div className="container">
          <div className="grid h-16 grid-cols-[auto_1fr_auto] items-center gap-4 lg:h-20 lg:grid-cols-[1fr_auto_1fr]">
            <div className="flex items-center gap-2 lg:hidden">
              <button
                type="button"
                aria-label="Abrir menu"
                onClick={() => setMenuOpen(true)}
                className="-ml-2 flex h-10 w-10 items-center justify-center"
              >
                <Menu className="h-5 w-5" strokeWidth={1.25} />
              </button>
            </div>

            <Link href="/" className="justify-self-start max-lg:justify-self-center lg:justify-self-start">
              <Wordmark className="text-[15px] sm:text-[17px] lg:text-[19px]" />
            </Link>

            <nav className="hidden items-center justify-center gap-3 xl:gap-5 lg:flex">
              {NAV.map(item => {
                const active =
                  item.href === "/" ? location === "/" : location === item.href || location.startsWith(`${item.href}/`);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="link-underline whitespace-nowrap text-[9px] font-medium uppercase tracking-[0.08em] text-ink/80 transition hover:text-ink xl:text-[10px] xl:tracking-[0.1em]"
                    data-active={active}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </nav>

            <div className="flex items-center justify-end gap-1 sm:gap-2">
              <button
                type="button"
                aria-label="Pesquisar produtos"
                onClick={() => setSearchOpen(true)}
                className="flex h-10 w-10 items-center justify-center transition hover:opacity-60"
              >
                <Search className="h-[18px] w-[18px]" strokeWidth={1.25} />
              </button>
              <button
                type="button"
                aria-label={`Sacola com ${count} ${count === 1 ? "item" : "itens"}`}
                onClick={openCart}
                className="relative flex h-10 w-10 items-center justify-center transition hover:opacity-60"
              >
                <ShoppingBag className="h-[18px] w-[18px]" strokeWidth={1.25} />
                {count > 0 && (
                  <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center bg-ink px-1 text-[9px] font-medium text-white">
                    {count}
                  </span>
                )}
              </button>
            </div>
          </div>
        </div>
      </header>

      {searchOpen && <SearchPanel onClose={() => setSearchOpen(false)} />}
      {menuOpen && <MobileMenu onClose={() => setMenuOpen(false)} />}
    </>
  );
}

export function HeaderSpacer() {
  return <div aria-hidden className="h-px w-full" />;
}

export { BRAND };
