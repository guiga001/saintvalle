import { COOKIE_NAME } from "@shared/const";
import { CATALOG } from "@shared/catalog";
import { CATEGORIES } from "../drizzle/schema";
import { TRPCError } from "@trpc/server";
import { z } from "zod";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { adminProcedure, publicProcedure, router } from "./_core/trpc";
import * as db from "./db";

const fallbackCatalog = CATALOG.map((product, index) => ({
  ...product,
  id: index + 1,
  images: JSON.parse(product.images) as string[],
  sizes: JSON.parse(product.sizes) as string[],
  supplierUrl: product.supplierUrl ?? null,
  createdAt: new Date(0),
  updatedAt: new Date(0),
}));

function listFallbackProducts(input: {
  q?: string;
  category?: (typeof CATALOG)[number]["category"];
  brand?: string;
  minPriceCents?: number;
  maxPriceCents?: number;
  sort?: "featured" | "price-asc" | "price-desc" | "newest" | "name";
  limit?: number;
} = {}) {
  let result = fallbackCatalog.filter(product => product.active);
  if (input.category) result = result.filter(product => product.category === input.category);
  if (input.brand) result = result.filter(product => product.brand === input.brand);
  if (input.minPriceCents !== undefined) result = result.filter(product => product.priceCents >= input.minPriceCents!);
  if (input.maxPriceCents !== undefined) result = result.filter(product => product.priceCents <= input.maxPriceCents!);
  if (input.q) {
    const query = input.q.toLocaleLowerCase("pt-BR");
    result = result.filter(product => `${product.name} ${product.brand} ${product.color}`.toLocaleLowerCase("pt-BR").includes(query));
  }
  switch (input.sort) {
    case "price-asc": result = [...result].sort((a, b) => a.priceCents - b.priceCents); break;
    case "price-desc": result = [...result].sort((a, b) => b.priceCents - a.priceCents); break;
    case "newest": result = [...result].sort((a, b) => Number(b.isNew) - Number(a.isNew)); break;
    case "name": result = [...result].sort((a, b) => a.name.localeCompare(b.name, "pt-BR")); break;
    default: result = [...result].sort((a, b) => Number(b.featured) - Number(a.featured) || (a.sortOrder ?? 0) - (b.sortOrder ?? 0));
  }
  return input.limit ? result.slice(0, input.limit) : result;
}

const categoryEnum = z.enum(CATEGORIES);

const productInput = z.object({
  slug: z
    .string()
    .min(2)
    .max(180)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use apenas letras minúsculas, números e hífens"),
  name: z.string().min(2).max(180),
  category: categoryEnum,
  brand: z.string().min(1).max(80),
  color: z.string().min(1).max(80),
  priceCents: z.number().int().min(0).max(100_000_00),
  description: z.string().min(1).max(4000),
  images: z.array(z.string().min(1)).max(8),
  sizes: z.array(z.string().min(1).max(10)).max(20),
  supplierUrl: z.string().max(600).optional().nullable(),
  featured: z.boolean().default(false),
  bestseller: z.boolean().default(false),
  isNew: z.boolean().default(false),
  active: z.boolean().default(true),
  sortOrder: z.number().int().default(0),
});

const cartItemInput = z.object({
  productId: z.number().int().positive(),
  size: z.string().min(1).max(10),
  quantity: z.number().int().min(1).max(99),
});

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  catalog: router({
    list: publicProcedure
      .input(
        z
          .object({
            q: z.string().max(120).optional(),
            category: categoryEnum.optional(),
            brand: z.string().max(80).optional(),
            minPriceCents: z.number().int().min(0).optional(),
            maxPriceCents: z.number().int().min(0).optional(),
            sort: z.enum(["featured", "price-asc", "price-desc", "newest", "name"]).optional(),
            limit: z.number().int().min(1).max(100).optional(),
          })
          .optional(),
      )
      .query(async ({ input }) => {
        const products = await db.listProducts(input ?? {});
        return products.length ? products : listFallbackProducts(input ?? {});
      }),

    brands: publicProcedure
      .input(z.object({ category: categoryEnum.optional() }).optional())
      .query(async ({ input }) => {
        const brands = await db.listBrands(input?.category);
        if (brands.length) return brands;
        const products = listFallbackProducts({ category: input?.category });
        return [...new Set(products.map(product => product.brand))]
          .sort((a, b) => a.localeCompare(b, "pt-BR"))
          .map(brand => ({ brand, count: products.filter(product => product.brand === brand).length }));
      }),

    get: publicProcedure.input(z.object({ slug: z.string().min(1).max(180) })).query(async ({ input }) => {
      const product = (await db.getProductBySlug(input.slug)) ?? fallbackCatalog.find(item => item.slug === input.slug) ?? null;
      if (!product || !product.active) {
        throw new TRPCError({ code: "NOT_FOUND", message: "Produto não encontrado" });
      }
      return product;
    }),

    related: publicProcedure
      .input(z.object({ slug: z.string().min(1), limit: z.number().int().min(1).max(8).default(4) }))
      .query(async ({ input }) => {
        const product = (await db.getProductBySlug(input.slug)) ?? fallbackCatalog.find(item => item.slug === input.slug) ?? null;
        if (!product) return [];
        const products = await db.listProducts({ category: product.category });
        const all = products.length ? products : listFallbackProducts({ category: product.category });
        return all.filter(p => p.id !== product.id).slice(0, input.limit);
      }),
  }),

  orders: router({
    create: publicProcedure
      .input(
        z.object({
          customerName: z.string().max(180).optional(),
          cep: z.string().max(20).optional(),
          address: z.string().max(400).optional(),
          items: z.array(cartItemInput).min(1).max(40),
        }),
      )
      .mutation(async ({ input }) => {
        // Prices are always taken from the catalog, never from the client.
        const catalog = await db.listProducts({});
        const byId = new Map(catalog.map(p => [p.id, p]));
        const items = [];
        for (const item of input.items) {
          const product = byId.get(item.productId);
          if (!product) {
            throw new TRPCError({ code: "BAD_REQUEST", message: "Produto indisponível no pedido" });
          }
          if (!product.sizes.includes(item.size)) {
            throw new TRPCError({ code: "BAD_REQUEST", message: `Tamanho indisponível: ${product.name}` });
          }
          items.push({
            productId: product.id,
            name: product.name,
            color: product.color,
            size: item.size,
            quantity: item.quantity,
            unitPriceCents: product.priceCents,
            subtotalCents: product.priceCents * item.quantity,
          });
        }
        const itemCount = items.reduce((sum, i) => sum + i.quantity, 0);
        const totalCents = items.reduce((sum, i) => sum + i.subtotalCents, 0);
        const id = await db.createOrder({
          customerName: input.customerName ?? null,
          cep: input.cep ?? null,
          address: input.address ?? null,
          items: JSON.stringify(items),
          itemCount,
          totalCents,
        });
        return { id, itemCount, totalCents };
      }),
  }),

  newsletter: router({
    subscribe: publicProcedure.input(z.object({ email: z.string().email().max(320) })).mutation(async ({ input }) => {
      await db.subscribeEmail(input.email.toLowerCase());
      return { ok: true };
    }),
  }),

  admin: router({
    products: router({
      list: adminProcedure.query(() => db.listProducts({ includeInactive: true, sort: "name" })),
      create: adminProcedure.input(productInput).mutation(async ({ input }) => {
        const id = await db.insertProduct({ ...input, images: JSON.stringify(input.images), sizes: JSON.stringify(input.sizes) });
        return { id };
      }),
      update: adminProcedure
        .input(productInput.partial().extend({ id: z.number().int().positive() }))
        .mutation(async ({ input }) => {
          const { id, images, sizes, ...rest } = input;
          const values: Record<string, unknown> = { ...rest };
          if (images) values.images = JSON.stringify(images);
          if (sizes) values.sizes = JSON.stringify(sizes);
          await db.updateProduct(id, values);
          return { ok: true };
        }),
      delete: adminProcedure.input(z.object({ id: z.number().int().positive() })).mutation(async ({ input }) => {
        await db.deleteProduct(input.id);
        return { ok: true };
      }),
    }),
    orders: router({
      list: adminProcedure.query(() => db.listOrders()),
      setStatus: adminProcedure
        .input(z.object({ id: z.number().int().positive(), status: z.enum(["novo", "em_atendimento", "concluido"]) }))
        .mutation(async ({ input }) => {
          await db.updateOrderStatus(input.id, input.status);
          return { ok: true };
        }),
    }),
  }),
});

export type AppRouter = typeof appRouter;
