import { describe, expect, it } from "vitest";
import {
  buildWhatsAppMessage,
  cartCount,
  cartSubtotal,
  lineKey,
  whatsAppLink,
  type CartLine,
} from "../client/src/lib/cart";
import { BRAND } from "../shared/shop";

const camiseta: CartLine = {
  productId: 1,
  slug: "camiseta-prl-classic-red",
  name: "Camiseta PRL Classic Red",
  color: "Vermelho",
  size: "M",
  priceCents: 15990,
  image: "/products/camiseta-prl-classic-red-1.webp",
  quantity: 2,
};

const slide: CartLine = {
  productId: 2,
  slug: "slide-armani-classic-beige",
  name: "Slide Armani Classic Beige",
  color: "Bege",
  size: "40",
  priceCents: 11990,
  image: "/products/slide-armani-classic-beige-1.webp",
  quantity: 1,
};

describe("carrinho", () => {
  it("soma unidades e subtotal por linha", () => {
    expect(cartCount([camiseta, slide])).toBe(3);
    expect(cartSubtotal([camiseta, slide])).toBe(43970);
  });

  it("trata o mesmo produto em tamanhos diferentes como linhas distintas", () => {
    expect(lineKey(camiseta)).not.toBe(lineKey({ ...camiseta, size: "G" }));
  });
});

describe("mensagem do WhatsApp", () => {
  it("segue o formato da marca com dois produtos", () => {
    const message = buildWhatsAppMessage([camiseta, slide]);
    expect(message).toBe(
      [
        "Olá! Gostaria de realizar um pedido na SAINT VALLE.",
        "",
        "*MEU PEDIDO*",
        "",
        "Produto 1: Camiseta PRL Classic Red",
        "Cor: Vermelho",
        "Tamanho: M",
        "Quantidade: 2",
        "Valor unitário: R$ 159,90",
        "Subtotal: R$ 319,80",
        "",
        "Produto 2: Slide Armani Classic Beige",
        "Cor: Bege",
        "Tamanho: 40",
        "Quantidade: 1",
        "Valor unitário: R$ 119,90",
        "Subtotal: R$ 119,90",
        "",
        "*RESUMO DO PEDIDO*",
        "",
        "Quantidade de produtos: 3 unidades.",
        "Valor total: R$ 439,70.",
        "",
        "Nome do cliente: ",
        "",
        "CEP: ",
        "",
        "Endereço: ",
      ].join("\n"),
    );
  });

  it("lista apenas os produtos escolhidos e ajusta o plural", () => {
    const message = buildWhatsAppMessage([camiseta], { name: "João", cep: "50000-000", address: "Rua do Sol, 10" });
    expect(message).toContain("Produto 1: Camiseta PRL Classic Red");
    expect(message).not.toContain("Produto 2");
    expect(message).toContain("Quantidade de produtos: 2 unidades.");
    expect(message).toContain("Nome do cliente: João");
    expect(message).toContain("Endereço: Rua do Sol, 10");
  });

  it("inclui todos os itens quando há cinco produtos", () => {
    const lines = Array.from({ length: 5 }, (_, i) => ({ ...slide, productId: 10 + i, size: String(39 + i) }));
    const message = buildWhatsAppMessage(lines);
    for (let i = 1; i <= 5; i += 1) expect(message).toContain(`Produto ${i}: Slide Armani Classic Beige`);
    expect(message).toContain("Quantidade de produtos: 5 unidades.");
    expect(message).toContain("Valor total: R$ 599,50.");
  });

  it("gera o link do número oficial com a mensagem codificada", () => {
    const link = whatsAppLink("Olá! *MEU PEDIDO* & Cia");
    expect(link.startsWith(`https://wa.me/${BRAND.whatsappNumber}?text=`)).toBe(true);
    const text = decodeURIComponent(link.split("?text=")[1]);
    expect(text).toBe("Olá! *MEU PEDIDO* & Cia");
    expect(link).toContain("%26");
    expect(link).not.toMatch(/[ ]/);
  });
});
