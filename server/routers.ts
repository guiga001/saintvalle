import { COOKIE_NAME } from "@shared/const";
import { TRPCError } from "@trpc/server";
import { z } from "zod";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { adminProcedure, publicProcedure, router } from "./_core/trpc";
import * as db from "./db";

const categoryEnum = z.enum(["bones", "bermudas", "slides", "camisetas", "polos"]);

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
      .query(({ input }) => db.listProducts(input ?? {})),

    brands: publicProcedure
      .input(z.object({ category: categoryEnum.optional() }).optional())
      .query(({ input }) => db.listBrands(input?.category)),

    get: publicProcedure.input(z.object({ slug: z.string().min(1).max(180) })).query(async ({ input }) => {
      const product = await db.getProductBySlug(input.slug);
      if (!product || !product.active) {
        throw new TRPCError({ code: "NOT_FOUND", message: "Produto não encontrado" });
      }
      return product;
    }),

    related: publicProcedure
      .input(z.object({ slug: z.string().min(1), limit: z.number().int().min(1).max(8).default(4) }))
      .query(async ({ input }) => {
        const product = await db.getProductBySlug(input.slug);
        if (!product) return [];
        const all = await db.listProducts({ category: product.category });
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
