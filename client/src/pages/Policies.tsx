import Seo from "@/components/Seo";
import { BRAND } from "@shared/shop";

const SECTIONS = [
  {
    id: "pedido",
    title: "Como funciona o pedido",
    paragraphs: [
      "A SAINT VALLE não usa carrinho de pagamento automático: a sacola monta o pedido e você o envia para a boutique pelo WhatsApp. Um atendente confirma a disponibilidade de cada peça, o tamanho escolhido, o valor do frete e as formas de pagamento antes de qualquer cobrança.",
      "O envio da mensagem não conclui a compra. O pedido só é considerado confirmado depois da resposta da boutique e do combinado entre as partes.",
    ],
  },
  {
    id: "pagamento",
    title: "Pagamento",
    paragraphs: [
      "Os meios de pagamento — Pix, cartão de crédito ou débito — são combinados diretamente com o atendimento no WhatsApp, assim como eventuais parcelamentos.",
      "Nenhum dado de cartão é solicitado ou armazenado pelo site.",
    ],
  },
  {
    id: "entrega",
    title: "Entrega",
    paragraphs: [
      "Enviamos para todo o Brasil por transportadora ou Correios, com prazo e frete calculados no atendimento a partir do seu CEP.",
      "Para Recife e região metropolitana, a entrega pode ser combinada pessoalmente ou por motoboy, com horário definido na conversa.",
      "O código de rastreio é enviado no mesmo número de WhatsApp em que o pedido foi feito, assim que o envio é postado.",
    ],
  },
  {
    id: "trocas",
    title: "Trocas e devoluções",
    paragraphs: [
      "Trocas de tamanho são aceitas em até 7 dias corridos após o recebimento, desde que a peça esteja sem uso, com etiquetas e na embalagem original.",
      "Para iniciar uma troca, envie uma mensagem para a boutique com o número do pedido e o motivo. O frete da primeira troca é combinado caso a caso.",
      "Se a peça apresentar defeito de fabricação, entre em contato imediatamente: resolvemos a substituição ou o reembolso, conforme o Código de Defesa do Consumidor (art. 18).",
    ],
  },
  {
    id: "tamanhos",
    title: "Tamanhos",
    paragraphs: [
      "Cada página de produto lista apenas os tamanhos disponíveis para aquela peça no momento da compra. Tamanhos esgotados não aparecem como opção.",
      "As tabelas seguem o padrão de cada marca. Em caso de dúvida entre dois tamanhos, envie sua altura e peso pelo WhatsApp: ajudamos a escolher.",
    ],
  },
  {
    id: "privacidade",
    title: "Privacidade",
    paragraphs: [
      "Coletamos apenas os dados necessários para atender o seu pedido: nome, endereço, CEP e número de WhatsApp informados na finalização.",
      "As informações são usadas exclusivamente para processar o pedido, organizar a entrega e dar suporte. Não vendemos nem compartilhamos seus dados com terceiros para fins de marketing.",
      "Se você assinar a newsletter, pode pedir a remoção do seu e-mail a qualquer momento pelo nosso contato.",
    ],
  },
  {
    id: "contato",
    title: "Contato",
    paragraphs: [
      `WhatsApp: ${BRAND.whatsappDisplay} — atendimento de segunda a sábado.`,
      `E-mail: ${BRAND.email}`,
      `Instagram: @${BRAND.instagramHandle}`,
      `Base da boutique: ${BRAND.city}.`,
    ],
  },
];

export default function Policies() {
  return (
    <>
      <Seo
        title="Políticas da loja"
        description="Como funciona o pedido na SAINT VALLE, prazos de entrega, trocas e devoluções, tamanhos e política de privacidade."
      />
      <div className="container pb-24 pt-10 lg:pt-16">
        <header className="max-w-2xl">
          <p className="overline text-stone">Informações</p>
          <h1 className="mt-3 font-serif text-[2.6rem] leading-[1.02] sm:text-5xl lg:text-6xl">Políticas da loja</h1>
          <p className="mt-5 text-sm leading-relaxed text-stone">
            Tudo o que você precisa saber antes, durante e depois de comprar na SAINT VALLE. Qualquer dúvida que não
            esteja aqui, é só chamar no WhatsApp.
          </p>
        </header>

        <div className="mt-14 grid gap-12 lg:grid-cols-[220px_1fr] lg:gap-20">
          <nav aria-label="Índice das políticas" className="lg:sticky lg:top-28 lg:self-start">
            <ul className="space-y-3 border-t border-line pt-5 text-sm">
              {SECTIONS.map((s, i) => (
                <li key={s.id}>
                  <a href={`#${s.id}`} className="group flex items-baseline gap-3 text-stone hover:text-ink">
                    <span className="font-serif text-xs">{String(i + 1).padStart(2, "0")}</span>
                    <span className="link-underline">{s.title}</span>
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="space-y-14">
            {SECTIONS.map((s, i) => (
              <section key={s.id} id={s.id} className="scroll-mt-28">
                <div className="flex items-baseline gap-4">
                  <span className="font-serif text-sm text-stone">{String(i + 1).padStart(2, "0")}</span>
                  <h2 className="font-serif text-3xl">{s.title}</h2>
                </div>
                <div className="mt-4 space-y-4 border-t border-line pt-5 text-[15px] leading-relaxed text-ink/80">
                  {s.paragraphs.map(p => (
                    <p key={p}>{p}</p>
                  ))}
                </div>
              </section>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
