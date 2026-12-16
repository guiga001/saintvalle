import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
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
  it("preserva os produtos existentes e amplia o catálogo sem slugs duplicados", () => {
    const slugs = CATALOG.map(product => product.slug);
    expect(CATALOG.length).toBeGreaterThan(57);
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

    expect(requested.filter(item => item.active)).toHaveLength(27);
    expect(requested.filter(item => !item.active).map(item => item.slug).sort()).toEqual([
      "bone-prl-classic-blue",
      "camiseta-reserva-essential-blue",
      "slide-hugo-boss-pure-white",
    ]);
  });

  it("exige foto local e tamanho confirmado para cada produto ativo; não usa fotos genéricas", () => {
    for (const item of requested.filter(candidate => candidate.active)) {
      const product = CATALOG.find(candidate => candidate.slug === item.slug)!;
      const images = JSON.parse(product.images) as string[];
      const sizes = JSON.parse(product.sizes) as string[];
      expect(images.length, item.slug).toBeGreaterThan(0);
      expect(sizes.length, item.slug).toBeGreaterThan(0);
      expect(product.supplierUrl, item.slug).toMatch(/^https:\/\/www\.portaldrop\.com\.br\//);
      for (const image of images) {
        expect(
          existsSync(resolve(process.cwd(), "client/public", image.replace(/^\//, ""))),
          `${item.slug}: ${image}`,
        ).toBe(true);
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
