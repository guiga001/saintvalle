import { Link, useParams } from "wouter";
import { ArrowLeft } from "lucide-react";
import Seo from "@/components/Seo";
import CatalogView from "@/components/shop/CatalogView";
import NotFound from "@/pages/NotFound";
import { CATEGORY_LIST } from "@shared/shop";

export default function Category() {
  const { slug } = useParams<{ slug: string }>();
  const category = CATEGORY_LIST.find(c => c.slug === slug);

  if (!category) return <NotFound />;

  const others = CATEGORY_LIST.filter(c => c.slug !== category.slug);

  return (
    <>
      <Seo
        title={category.name}
        description={`${category.name} SAINT VALLE — ${category.description}`}
      />
      <CatalogView
        key={category.slug}
        category={category.slug}
        overline={`Categoria ${category.index}`}
        title={category.name}
        description={category.description}
      />

      <section className="border-t border-line">
        <div className="container py-14">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="overline text-stone">Continue explorando</p>
              <h2 className="mt-2 font-serif text-3xl">Outras categorias</h2>
            </div>
            <Link
              href="/produtos"
              className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.18em] underline underline-offset-4"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> Ver coleção completa
            </Link>
          </div>
          <ul className="mt-8 grid grid-cols-2 gap-x-4 gap-y-6 lg:grid-cols-4">
            {others.map(c => (
              <li key={c.slug}>
                <Link href={`/categoria/${c.slug}`} className="group flex items-baseline gap-3">
                  <span className="font-serif text-sm text-stone">{c.index}</span>
                  <span className="font-serif text-2xl transition-opacity group-hover:opacity-60">{c.name}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
