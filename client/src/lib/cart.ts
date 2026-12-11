import { BRAND } from "@shared/shop";
import { formatPrice } from "./format";

export type CartLine = {
  productId: number;
  slug: string;
  name: string;
  color: string;
  size: string;
  priceCents: number;
  image: string;
  quantity: number;
};

export type CustomerInfo = {
  name: string;
  cep: string;
  address: string;
};

export function lineKey(line: Pick<CartLine, "productId" | "size">): string {
  return `${line.productId}::${line.size}`;
}

export function cartCount(lines: CartLine[]): number {
  return lines.reduce((sum, l) => sum + l.quantity, 0);
}

export function cartSubtotal(lines: CartLine[]): number {
  return lines.reduce((sum, l) => sum + l.priceCents * l.quantity, 0);
}

export const EMPTY_CUSTOMER: CustomerInfo = { name: "", cep: "", address: "" };

/**
 * Monta a mensagem enviada ao WhatsApp da loja, no formato definido pela marca.
 */
export function buildWhatsAppMessage(lines: CartLine[], customer: CustomerInfo = EMPTY_CUSTOMER): string {
  const blocks = lines.map((line, index) => {
    const subtotal = line.priceCents * line.quantity;
    return [
      `Produto ${index + 1}: ${line.name}`,
      `Cor: ${line.color}`,
      `Tamanho: ${line.size}`,
      `Quantidade: ${line.quantity}`,
      `Valor unitário: ${formatPrice(line.priceCents)}`,
      `Subtotal: ${formatPrice(subtotal)}`,
    ].join("\n");
  });

  const totalUnits = cartCount(lines);
  const total = cartSubtotal(lines);

  return [
    `Olá! Gostaria de realizar um pedido na ${BRAND.name}.`,
    "",
    "*MEU PEDIDO*",
    "",
    blocks.join("\n\n"),
    "",
    "*RESUMO DO PEDIDO*",
    "",
    `Quantidade de produtos: ${totalUnits} ${totalUnits === 1 ? "unidade" : "unidades"}.`,
    `Valor total: ${formatPrice(total)}.`,
    "",
    `Nome do cliente: ${customer.name}`,
    "",
    `CEP: ${customer.cep}`,
    "",
    `Endereço: ${customer.address}`,
  ].join("\n");
}

export function whatsAppLink(message: string): string {
  return `https://wa.me/${BRAND.whatsappNumber}?text=${encodeURIComponent(message)}`;
}

export function whatsAppProductLink(productName: string, size?: string): string {
  const details = size ? ` Tamanho ${size}.` : "";
  const message = `Olá! Gostaria de saber mais sobre ${productName}.${details}`;
  return `https://wa.me/${BRAND.whatsappNumber}?text=${encodeURIComponent(message)}`;
}

export function whatsAppRawLink(message: string): string {
  return `https://wa.me/${BRAND.whatsappNumber}?text=${encodeURIComponent(message)}`;
}
