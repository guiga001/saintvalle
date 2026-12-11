import { useEffect, useRef, useState, type ReactNode } from "react";
import { Link } from "wouter";
import { ArrowRight } from "lucide-react";

export function Reveal({ children, className = "", delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === "undefined") {
      setVisible(true);
      return;
    }
    const observer = new IntersectionObserver(
      entries => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setVisible(true);
            observer.disconnect();
          }
        }
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={`reveal ${className}`}
      data-visible={visible}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </div>
  );
}

type SectionHeadingProps = {
  overline?: string;
  title: string;
  description?: string;
  href?: string;
  linkLabel?: string;
  align?: "left" | "center";
  className?: string;
};

export function SectionHeading({
  overline,
  title,
  description,
  href,
  linkLabel = "Ver tudo",
  align = "left",
  className = "",
}: SectionHeadingProps) {
  return (
    <div
      className={`flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between ${
        align === "center" ? "text-center sm:flex-col sm:items-center" : ""
      } ${className}`}
    >
      <div className="max-w-2xl">
        {overline && <p className="overline text-stone">{overline}</p>}
        <h2 className="mt-3 font-serif text-[2rem] leading-[1.05] sm:text-4xl lg:text-[2.9rem]">{title}</h2>
        {description && <p className="mt-4 max-w-xl text-sm leading-relaxed text-stone">{description}</p>}
      </div>
      {href && (
        <Link
          href={href}
          className="link-underline inline-flex shrink-0 items-center gap-2 self-start text-[11px] uppercase tracking-[0.2em] sm:self-auto"
        >
          {linkLabel} <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.25} />
        </Link>
      )}
    </div>
  );
}

export function ProductGrid({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div className={`grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:grid-cols-4 lg:gap-x-6 lg:gap-y-14 ${className}`}>
      {children}
    </div>
  );
}

export function EmptyState({ title, description, action }: { title: string; description: string; action?: ReactNode }) {
  return (
    <div className="border border-line bg-white/60 px-8 py-20 text-center">
      <h3 className="font-serif text-3xl">{title}</h3>
      <p className="mx-auto mt-3 max-w-md text-sm text-stone">{description}</p>
      {action && <div className="mt-8 flex justify-center">{action}</div>}
    </div>
  );
}
