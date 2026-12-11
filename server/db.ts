import { and, asc, desc, eq, like, or, sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import mysql from "mysql2/promise";
import {
  InsertOrder,
  InsertProduct,
  InsertUser,
  Order,
  Product,
  orders,
  products,
  subscribers,
  users,
} from "../drizzle/schema";
import { ENV } from "./_core/env";

// The managed database closes a connection after about 340 seconds without
// traffic, and TCP keep-alive does not prevent it. Keep this pool when changing
// the file: it closes idle connections first, so a request after a quiet period
// does not pick up a connection the server already dropped.
const IDLE_TIMEOUT_MS = 240_000;
const CONNECTION_LOST_CODES = new Set(["PROTOCOL_CONNECTION_LOST", "ECONNRESET", "EPIPE"]);

function isConnectionLost(error: unknown): boolean {
  const code = (error as { code?: unknown } | null)?.code;
  return typeof code === "string" && CONNECTION_LOST_CODES.has(code);
}

function isReadStatement(query: unknown): boolean {
  const sql = typeof query === "string" ? query : (query as { sql?: unknown } | null)?.sql;
  return typeof sql === "string" && /^\s*(select|show)\b/i.test(sql);
}

function createDb(uri: string) {
  const pool = mysql.createPool({
    uri,
    connectionLimit: 10,
    // mysql2 closes idle connections only when maxIdle is below connectionLimit.
    maxIdle: 5,
    idleTimeout: IDLE_TIMEOUT_MS,
  });

  // Retry a read once on another connection when its connection was lost.
  // Writes are not retried: a lost connection cannot tell whether they applied.
  for (const method of ["query", "execute"] as const) {
    const run = pool[method].bind(pool) as (...args: unknown[]) => Promise<unknown>;
    const runWithRetry = async (...args: unknown[]) => {
      try {
        return await run(...args);
      } catch (error) {
        if (!isReadStatement(args[0]) || !isConnectionLost(error)) throw error;
        return run(...args);
      }
    };
    Object.assign(pool, { [method]: runWithRetry });
  }

  return drizzle(pool);
}

let _db: ReturnType<typeof createDb> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = createDb(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    throw new Error("Database is not available");
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = "admin";
      updateSet.role = "admin";
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

/* ----------------------------- Catálogo ----------------------------- */

export type ProductDto = Omit<Product, "images" | "sizes"> & {
  images: string[];
  sizes: string[];
};

function toDto(row: Product): ProductDto {
  let images: string[] = [];
  let sizes: string[] = [];
  try {
    images = JSON.parse(row.images ?? "[]");
  } catch {
    images = [];
  }
  try {
    sizes = JSON.parse(row.sizes ?? "[]");
  } catch {
    sizes = [];
  }
  return { ...row, images, sizes };
}

export type ProductFilters = {
  q?: string;
  category?: string;
  brand?: string;
  minPriceCents?: number;
  maxPriceCents?: number;
  sort?: "featured" | "price-asc" | "price-desc" | "newest" | "name";
  includeInactive?: boolean;
  limit?: number;
};

export async function listProducts(filters: ProductFilters = {}): Promise<ProductDto[]> {
  const db = await getDb();
  if (!db) return [];
  const where = [];
  if (!filters.includeInactive) where.push(eq(products.active, true));
  if (filters.category) where.push(eq(products.category, filters.category as Product["category"]));
  if (filters.brand) where.push(eq(products.brand, filters.brand));
  if (filters.minPriceCents !== undefined) where.push(sql`${products.priceCents} >= ${filters.minPriceCents}`);
  if (filters.maxPriceCents !== undefined) where.push(sql`${products.priceCents} <= ${filters.maxPriceCents}`);
  if (filters.q) {
    const term = `%${filters.q}%`;
    where.push(or(like(products.name, term), like(products.brand, term), like(products.color, term)));
  }

  let orderBy;
  switch (filters.sort) {
    case "price-asc":
      orderBy = [asc(products.priceCents), asc(products.name)];
      break;
    case "price-desc":
      orderBy = [desc(products.priceCents), asc(products.name)];
      break;
    case "newest":
      orderBy = [desc(products.isNew), desc(products.createdAt)];
      break;
    case "name":
      orderBy = [asc(products.name)];
      break;
    default:
      orderBy = [desc(products.featured), asc(products.sortOrder), asc(products.id)];
  }

  let query = db.select().from(products);
  const rows = await (where.length ? query.where(and(...where)) : query).orderBy(...orderBy);
  const mapped = rows.map(toDto);
  return filters.limit ? mapped.slice(0, filters.limit) : mapped;
}

export async function getProductBySlug(slug: string): Promise<ProductDto | null> {
  const db = await getDb();
  if (!db) return null;
  const rows = await db.select().from(products).where(eq(products.slug, slug)).limit(1);
  return rows.length ? toDto(rows[0]) : null;
}

export async function listBrands(category?: Product["category"]): Promise<{ brand: string; count: number }[]> {
  const db = await getDb();
  if (!db) return [];
  const where = category ? and(eq(products.active, true), eq(products.category, category)) : eq(products.active, true);
  const rows = await db
    .select({ brand: products.brand, count: sql<number>`count(*)` })
    .from(products)
    .where(where)
    .groupBy(products.brand)
    .orderBy(asc(products.brand));
  return rows.map(r => ({ brand: r.brand, count: Number(r.count) }));
}

export async function countProducts(): Promise<number> {
  const db = await getDb();
  if (!db) return 0;
  const rows = await db.select({ count: sql<number>`count(*)` }).from(products);
  return Number(rows[0]?.count ?? 0);
}

function readInsertId(result: unknown): number {
  const candidate = Array.isArray(result) ? result[0] : result;
  const insertId = (candidate as { insertId?: number } | undefined)?.insertId;
  return Number(insertId ?? 0);
}

export async function insertProduct(values: InsertProduct): Promise<number> {
  const db = await getDb();
  if (!db) throw new Error("Banco de dados indisponível");
  const result = await db.insert(products).values(values);
  return readInsertId(result);
}

export async function updateProduct(id: number, values: Partial<InsertProduct>): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Banco de dados indisponível");
  await db.update(products).set(values).where(eq(products.id, id));
}

export async function deleteProduct(id: number): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Banco de dados indisponível");
  await db.delete(products).where(eq(products.id, id));
}

/* ----------------------------- Pedidos ----------------------------- */

export async function createOrder(values: InsertOrder): Promise<number> {
  const db = await getDb();
  if (!db) throw new Error("Banco de dados indisponível");
  const result = await db.insert(orders).values(values);
  return readInsertId(result);
}

export async function listOrders(): Promise<(Omit<Order, "items"> & { items: unknown[] })[]> {
  const db = await getDb();
  if (!db) return [];
  const rows = await db.select().from(orders).orderBy(desc(orders.createdAt)).limit(200);
  return rows.map(r => {
    let items: unknown[] = [];
    try {
      items = JSON.parse(r.items);
    } catch {
      items = [];
    }
    return { ...r, items };
  });
}

export async function updateOrderStatus(id: number, status: Order["status"]): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Banco de dados indisponível");
  await db.update(orders).set({ status }).where(eq(orders.id, id));
}

/* ---------------------------- Newsletter ---------------------------- */

export async function subscribeEmail(email: string): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Banco de dados indisponível");
  await db.insert(subscribers).values({ email }).onDuplicateKeyUpdate({ set: { email } });
}

/* ------------------------------ Seed ------------------------------- */

export async function seedCatalog(
  items: InsertProduct[],
): Promise<{ inserted: number; skipped: number }> {
  const db = await getDb();
  if (!db) throw new Error("Banco de dados indisponível");
  let inserted = 0;
  let skipped = 0;
  for (const item of items) {
    const existing = await db.select({ id: products.id }).from(products).where(eq(products.slug, item.slug)).limit(1);
    if (existing.length) {
      skipped++;
      continue;
    }
    await db.insert(products).values(item);
    inserted++;
  }
  return { inserted, skipped };
}
