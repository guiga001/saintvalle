import { boolean, int, mysqlEnum, mysqlTable, text, timestamp, varchar } from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 */
export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

export const CATEGORIES = ["bones", "bermudas", "slides", "jeans", "camisetas", "polos", "sueteres", "moletons"] as const;

export const products = mysqlTable("products", {
  id: int("id").autoincrement().primaryKey(),
  slug: varchar("slug", { length: 180 }).notNull().unique(),
  name: varchar("name", { length: 180 }).notNull(),
  category: mysqlEnum("category", CATEGORIES).notNull(),
  brand: varchar("brand", { length: 80 }).notNull(),
  color: varchar("color", { length: 80 }).notNull(),
  priceCents: int("priceCents").notNull(),
  description: text("description").notNull(),
  /** JSON array of image paths, e.g. ["/products/x-1.webp"] */
  images: text("images").notNull(),
  /** JSON array of available sizes, e.g. ["P","M","G"] or ["40","41"] */
  sizes: text("sizes").notNull(),
  supplierUrl: varchar("supplierUrl", { length: 600 }),
  featured: boolean("featured").default(false).notNull(),
  bestseller: boolean("bestseller").default(false).notNull(),
  isNew: boolean("isNew").default(false).notNull(),
  active: boolean("active").default(true).notNull(),
  sortOrder: int("sortOrder").default(0).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Product = typeof products.$inferSelect;
export type InsertProduct = typeof products.$inferInsert;

export const orders = mysqlTable("orders", {
  id: int("id").autoincrement().primaryKey(),
  customerName: varchar("customerName", { length: 180 }),
  cep: varchar("cep", { length: 20 }),
  address: text("address"),
  /** JSON array of {productId,name,color,size,quantity,unitPriceCents,subtotalCents} */
  items: text("items").notNull(),
  itemCount: int("itemCount").notNull(),
  totalCents: int("totalCents").notNull(),
  status: mysqlEnum("status", ["novo", "em_atendimento", "concluido"]).default("novo").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Order = typeof orders.$inferSelect;
export type InsertOrder = typeof orders.$inferInsert;

export const subscribers = mysqlTable("subscribers", {
  id: int("id").autoincrement().primaryKey(),
  email: varchar("email", { length: 320 }).notNull().unique(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});
