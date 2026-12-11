const brl = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
});

export function formatPrice(cents: number): string {
  return brl.format(cents / 100).replace(/\u00a0/g, " ");
}

/** Ex.: 3 x de R$ 39,97 sem juros */
export function installmentLabel(cents: number, times = 3): string {
  const value = cents / times;
  return `ou ${times}x de ${formatPrice(Math.round(value))} sem juros`;
}

export function formatCep(value: string): string {
  const digits = value.replace(/\D/g, "").slice(0, 8);
  return digits.replace(/^(\d{5})(\d)/, "$1-$2");
}

export function pluralize(count: number, singular: string, plural: string): string {
  return count === 1 ? singular : plural;
}
