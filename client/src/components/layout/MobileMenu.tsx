import { useEffect } from "react";
import { Link } from "wouter";
import { X, ArrowUpRight } from "lucide-react";
import { CATEGORY_LIST, WHATSAPP_URL } from "@shared/shop";
import Wordmark from "./Wordmark";

export default function MobileMenu({ onClose }: { onClose: () => void }) {
  useEffect(() => {
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      document.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-[60] flex flex-col bg-paper">
      <div className="border-b border-line">
        <div className="container flex h-16 items-center justify-between">
          <Wordmark className="text-[15px]" />
          <button type="button" aria-label="Fechar menu" onClick={onClose} className="p-2">
            <X className="h-5 w-5" strokeWidth={1.25} />
          </button>
        </div>
      </div>

      <nav className="container flex-1 overflow-y-auto py-8">
        <ul className="space-y-1">
          <li>
            <Link href="/" onClick={onClose} className="block py-3 font-serif text-3xl">
              Início
            </Link>
          </li>
          <li>
            <Link href="/produtos" onClick={onClose} className="block py-3 font-serif text-3xl">
              Todos os produtos
            </Link>
          </li>
        </ul>

        <p className="overline mt-8 mb-3 text-stone">Categorias</p>
        <ul className="divide-y divide-line border-y border-line">
          {CATEGORY_LIST.map(c => (
            <li key={c.slug}>
              <Link
                href={`/categoria/${c.slug}`}
                onClick={onClose}
                className="flex items-center justify-between py-4"
              >
                <span className="font-serif text-2xl">{c.name}</span>
                <span className="text-[10px] tracking-[0.2em] text-stone">{c.index}</span>
              </Link>
            </li>
          ))}
        </ul>

        <div className="mt-8 space-y-3">
          <Link href="/sobre" onClick={onClose} className="block text-sm uppercase tracking-[0.16em]">
            Nossa identidade
          </Link>
          <a
            href={WHATSAPP_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 text-sm uppercase tracking-[0.16em]"
          >
            Atendimento no WhatsApp <ArrowUpRight className="h-3.5 w-3.5" />
          </a>
        </div>
      </nav>
    </div>
  );
}
