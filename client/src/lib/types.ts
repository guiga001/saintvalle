import type { CategorySlug } from "@shared/shop";

export type ProductDto = {
  id: number;
  slug: string;
  name: string;
  category: CategorySlug;
  brand: string;
  color: string;
  priceCents: number;
  description: string;
  images: string[];
  sizes: string[];
  supplierUrl: string | null;
  featured: boolean;
  bestseller: boolean;
  isNew: boolean;
  active: boolean;
  sortOrder: number;
  createdAt: Date | string;
  updatedAt: Date | string;
};
