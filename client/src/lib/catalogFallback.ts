import { CATALOG } from "@shared/catalog";
import type { CategorySlug } from "@shared/shop";
import type { ProductDto } from "./types";

export type CatalogFilters = {
  q?: string;
  category?: CategorySlug;
  brand?: string;
  minPriceCents?: number;
  maxPriceCents?: number;
  sort?: "featured" | "price-asc" | "price-desc" | "newest" | "name";
  limit?: number;
};

export const FALLBACK_CATALOG: ProductDto[] = CATALOG.map((item, index) => ({
  ...item,
  id: index + 1,
  images: JSON.parse(item.images) as string[],
  sizes: JSON.parse(item.sizes) as string[],
  supplierUrl: item.supplierUrl ?? null,
  featured: item.featured ?? false,
  bestseller: item.bestseller ?? false,
  isNew: item.isNew ?? false,
  active: item.active ?? true,
  sortOrder: item.sortOrder ?? index,
  createdAt: "2026-01-01T00:00:00.000Z",
  updatedAt: "2026-01-01T00:00:00.000Z",
}));

export function getFallbackProducts(filters: CatalogFilters = {}): ProductDto[] {
  let products = FALLBACK_CATALOG.filter(item => item.active);
  if (filters.category) products = products.filter(item => item.category === filters.category);
  if (filters.brand) products = products.filter(item => item.brand === filters.brand);
  if (filters.minPriceCents !== undefined) products = products.filter(item => item.priceCents >= filters.minPriceCents!);
  if (filters.maxPriceCents !== undefined) products = products.filter(item => item.priceCents <= filters.maxPriceCents!);
  if (filters.q) {
    const query = filters.q.toLocaleLowerCase("pt-BR");
    products = products.filter(item => `${item.name} ${item.brand} ${item.color}`.toLocaleLowerCase("pt-BR").includes(query));
  }
  switch (filters.sort) {
    case "price-asc": products = [...products].sort((a, b) => a.priceCents - b.priceCents); break;
    case "price-desc": products = [...products].sort((a, b) => b.priceCents - a.priceCents); break;
    case "newest": products = [...products].sort((a, b) => Number(b.isNew) - Number(a.isNew)); break;
    case "name": products = [...products].sort((a, b) => a.name.localeCompare(b.name, "pt-BR")); break;
    default: products = [...products].sort((a, b) => Number(b.featured) - Number(a.featured) || a.sortOrder - b.sortOrder);
  }
  return filters.limit ? products.slice(0, filters.limit) : products;
}

export function getFallbackBrands(category?: CategorySlug) {
  const products = getFallbackProducts({ category });
  return [...new Set(products.map(item => item.brand))]
    .sort((a, b) => a.localeCompare(b, "pt-BR"))
    .map(brand => ({ brand, count: products.filter(item => item.brand === brand).length }));
}
