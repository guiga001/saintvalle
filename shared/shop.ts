export const BRAND = {
  name: "SAINT VALLE",
  tagline: "Elevate your style.",
  instagramHandle: "saintvalle",
  instagramUrl: "https://www.instagram.com/saintvalle/",
  email: "contato@saintvalle.com.br",
  whatsappNumber: "5581982717213",
  whatsappDisplay: "(81) 98271-7213",
  city: "Recife — PE",
} as const;

export const WHATSAPP_URL = `https://wa.me/${BRAND.whatsappNumber}`;

export type CategorySlug = "bones" | "bermudas" | "slides" | "camisetas" | "polos";

export const CATEGORY_LIST: {
  slug: CategorySlug;
  name: string;
  shortName: string;
  description: string;
  index: string;
}[] = [
  {
    slug: "bones",
    name: "Bonés",
    shortName: "Bonés",
    description: "Silhuetas clássicas em algodão, para completar o look com discrição.",
    index: "01",
  },
  {
    slug: "bermudas",
    name: "Bermudas & Shorts",
    shortName: "Bermudas",
    description: "Alfaiataria leve e sarja para os dias de sol, do clube ao fim de tarde.",
    index: "02",
  },
  {
    slug: "slides",
    name: "Slides",
    shortName: "Slides",
    description: "Conforto à beira da piscina, com a assinatura das casas italianas.",
    index: "03",
  },
  {
    slug: "camisetas",
    name: "Camisetas",
    shortName: "Camisetas",
    description: "Básicos bem resolvidos — algodão encorpado, caimento limpo.",
    index: "04",
  },
  {
    slug: "polos",
    name: "Polos",
    shortName: "Polos",
    description: "O preppy atemporal, em tons profundos e caimento estruturado.",
    index: "05",
  },
];

export const CATEGORY_LABEL: Record<string, string> = Object.fromEntries(
  CATEGORY_LIST.map(c => [c.slug, c.name]),
);

export const SIZE_ORDER = ["PP", "P", "M", "G", "GG", "EG", "G1", "ÚNICO"];

export function sortSizes(sizes: string[]): string[] {
  return [...sizes].sort((a, b) => {
    const ia = SIZE_ORDER.indexOf(a);
    const ib = SIZE_ORDER.indexOf(b);
    if (ia !== -1 && ib !== -1) return ia - ib;
    if (ia !== -1) return -1;
    if (ib !== -1) return 1;
    return Number(a) - Number(b) || a.localeCompare(b);
  });
}
