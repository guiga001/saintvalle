import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { CATALOG } from "../shared/catalog";
import { CATEGORY_LIST } from "../shared/shop";

type RequestedProduct = {
  slug: string;
  name: string;
  category: string;
  priceCents: number;
  active: boolean;
};

const requested = JSON.parse(
  readFileSync(new URL("../docs/new-products-pending.json", import.meta.url), "utf8"),
) as RequestedProduct[];

describe("catálogo SAINT VALLE", () => {
  it("preserva o catálogo existente e inclui os 30 produtos pedidos sem slugs duplicados", () => {
    const slugs = CATALOG.map(product => product.slug);
    expect(CATALOG).toHaveLength(57);
    expect(new Set(slugs).size).toBe(slugs.length);
    expect(requested).toHaveLength(30);

    for (const item of requested) {
      const product = CATALOG.find(candidate => candidate.slug === item.slug);
      expect(product).toBeDefined();
      expect(product).toMatchObject({
        name: item.name,
        category: item.category,
        priceCents: item.priceCents,
        active: item.active,
      });
    }
  });

  it("só atribui fotos, tamanhos ou anúncios quando confirmados pelo fornecedor", () => {
    for (const item of requested) {
      const product = CATALOG.find(candidate => candidate.slug === item.slug);
      if (item.slug === "bone-prl-classic-black") {
        expect(product).toMatchObject({
          images: '["/products/bone-prl-classic-black-1.jpg", "/products/bone-prl-classic-black-2.jpg"]',
          sizes: '["ÚNICO"]',
          supplierUrl: "https://www.portaldrop.com.br/bone-prl-preto-8408",
        });
      } else {
        expect(product).toMatchObject({ images: "[]", sizes: "[]", supplierUrl: null });
      }
    }
  });

  it("expõe as oito categorias exigidas sem remover categorias anteriores", () => {
    expect(CATEGORY_LIST.map(category => category.slug)).toEqual([
      "bones",
      "bermudas",
      "slides",
      "jeans",
      "camisetas",
      "polos",
      "sueteres",
      "moletons",
    ]);
  });
});
