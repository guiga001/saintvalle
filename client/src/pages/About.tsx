import { Link } from "wouter";
import { ArrowRight } from "lucide-react";
import Seo from "@/components/Seo";
import { Reveal } from "@/components/shop/Section";
import { BRAND } from "@shared/shop";

const IDENTITY = "/manus-storage/public/async-images/HB4aLLYZSsBCMaZX5kETMi/image-2.webp";
const EDITORIAL = "/manus-storage/public/async-images/HB4aLLYZSsBCMaZX5kETMi/image-3.webp";

const PRINCIPLES = [
  {
    index: "01",
    title: "Seleção, não catálogo",
    text: "Cada peça é escolhida uma a uma — pela cor, pelo caimento e pela forma como conversa com as outras. Nada entra na loja por volume.",
  },
  {
    index: "02",
    title: "Marcas que atravessam estações",
    text: "Polo Ralph Lauren, Tommy Hilfiger, Lacoste, Hugo Boss, Armani e Emporio Armani, Calvin Klein, Diesel, Reserva, Aramis e Brooksfield: casas com identidade própria, reunidas num mesmo vocabulário.",
  },
  {
    index: "03",
    title: "Pouca coisa, bem escolhida",
    text: "Acreditamos no guarda-roupa enxuto. Uma bermuda certa, um slide confortável e uma camiseta que resolve o fim de semana valem mais do que uma gaveta cheia.",
  },
  {
    index: "04",
    title: "Atendimento direto",
    text: "Sem robôs de suporte. Cada pedido é confirmado pessoalmente pelo WhatsApp, com atenção ao tamanho, à cor e ao prazo de entrega.",
  },
];

export default function About() {
  return (
    <>
      <Seo
        title="Nossa identidade"
        description="SAINT VALLE é uma boutique de moda masculina em Recife: curadoria de peças premium de marcas atemporais, com atendimento direto e pessoal."
        image={IDENTITY}
      />

      <section className="container pt-10 lg:pt-16">
        <div className="grid items-end gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:gap-16">
          <div>
            <p className="overline text-stone">Nossa identidade</p>
            <h1 className="mt-4 font-serif text-[2.75rem] leading-[0.98] sm:text-6xl lg:text-[4.4rem]">
              O luxo silencioso
              <br />
              de estar bem vestido.
            </h1>
            <p className="mt-7 max-w-lg text-[15px] leading-relaxed text-stone">
              SAINT VALLE nasceu em {BRAND.city}, de uma ideia simples: o estilo não precisa gritar. Reunimos peças de
              marcas que dispensam apresentação e as organizamos como um guarda-roupa — coerente, versátil, sem excesso.
            </p>
            <div className="mt-9 flex flex-wrap items-center gap-6">
              <Link href="/produtos" className="btn-ink">
                Explorar a coleção <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <a
                href={BRAND.instagramUrl}
                target="_blank"
                rel="noreferrer noopener"
                className="text-[11px] uppercase tracking-[0.18em] underline underline-offset-4"
              >
                @{BRAND.instagramHandle}
              </a>
            </div>
          </div>
          <Reveal>
            <figure className="relative">
              <img
                src={IDENTITY}
                alt="Detalhe de um look SAINT VALLE em tons neutros"
                className="aspect-[4/5] w-full object-cover"
                loading="eager"
              />
            </figure>
          </Reveal>
        </div>
      </section>

      <section className="mt-20 border-y border-line bg-sand/30">
        <div className="container grid gap-12 py-16 lg:grid-cols-[0.85fr_1.15fr] lg:gap-20">
          <div>
            <p className="overline text-stone">O manifesto</p>
            <h2 className="mt-3 font-serif text-4xl leading-tight lg:text-5xl">
              Elegância é o que sobra quando o barulho passa.
            </h2>
          </div>
          <div className="space-y-6 text-[15px] leading-relaxed text-ink/80">
            <p>
              Tem uma escola de estilo que não depende de tendência: tecidos que seguem o corpo, cores que não brigam
              entre si e uma certa naturalidade em quem veste. É essa escola que perseguimos.
            </p>
            <p>
              A SAINT VALLE existe para quem já entendeu que uma camiseta bem cortada e um boné discreto fazem mais por
              um visual do que qualquer logotipo gigante. Por isso nossa vitrine é curta e criteriosa — e o atendimento,
              sempre direto.
            </p>
            <p className="font-serif text-xl italic text-ink">
              “Poucas peças, escolhidas com cuidado, usadas sem pressa.”
            </p>
          </div>
        </div>
      </section>

      <section className="container py-20">
        <p className="overline text-stone">No que acreditamos</p>
        <div className="mt-8 grid gap-x-12 gap-y-10 sm:grid-cols-2">
          {PRINCIPLES.map((p, i) => (
            <Reveal key={p.index} delay={i * 60}>
              <div className="border-t border-line pt-5">
                <span className="font-serif text-sm text-stone">{p.index}</span>
                <h3 className="mt-2 font-serif text-2xl">{p.title}</h3>
                <p className="mt-3 max-w-md text-sm leading-relaxed text-stone">{p.text}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="container pb-24">
        <div className="grid items-stretch gap-0 lg:grid-cols-2">
          <img
            src={EDITORIAL}
            alt="Composição editorial SAINT VALLE com peças da coleção"
            className="h-full min-h-[320px] w-full object-cover"
            loading="lazy"
          />
          <div className="flex flex-col justify-center bg-ink px-8 py-14 text-white sm:px-14">
            <p className="overline text-white/60">Atendimento</p>
            <h2 className="mt-3 font-serif text-4xl leading-tight">Fale com a gente antes de decidir.</h2>
            <p className="mt-5 max-w-md text-sm leading-relaxed text-white/70">
              Dúvida de tamanho, combinação de cores ou disponibilidade de uma peça? O WhatsApp da boutique é atendido
              por uma pessoa de verdade, de segunda a sábado.
            </p>
            <div className="mt-9 flex flex-wrap items-center gap-6">
              <a
                href={`https://wa.me/${BRAND.whatsappNumber}`}
                target="_blank"
                rel="noreferrer noopener"
                className="inline-flex items-center justify-center gap-3 border border-white px-8 py-4 text-[11px] uppercase tracking-[0.22em] transition hover:bg-white hover:text-ink"
              >
                WhatsApp {BRAND.whatsappDisplay}
              </a>
              <Link
                href="/politicas"
                className="text-[11px] uppercase tracking-[0.18em] underline underline-offset-4"
              >
                Políticas da loja
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
