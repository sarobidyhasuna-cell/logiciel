import {
  integer,
  numeric,
  pgTable,
  serial,
  text,
  timestamp,
  varchar,
} from "drizzle-orm/pg-core";

export const settings = pgTable("settings", {
  id: serial("id").primaryKey(),
  companyName: varchar("company_name", { length: 160 }).notNull().default("Eray Digital S.A.R.L"),
  nif: varchar("nif", { length: 60 }).notNull().default(""),
  stat: varchar("stat", { length: 80 }).notNull().default(""),
  rcs: varchar("rcs", { length: 80 }).notNull().default(""),
  phone: varchar("phone", { length: 120 }).notNull().default(""),
  email: varchar("email", { length: 160 }).notNull().default(""),
  address: varchar("address", { length: 240 }).notNull().default(""),
  logoUrl: varchar("logo_url", { length: 400 }).notNull().default("/logo-eray.png"),
  currency: varchar("currency", { length: 10 }).notNull().default("AR"),
  signatory: varchar("signatory", { length: 120 }).notNull().default("Le gérant"),
  defaultConditions: text("default_conditions").notNull().default(""),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const invoices = pgTable("invoices", {
  id: serial("id").primaryKey(),
  type: varchar("type", { length: 20 }).notNull().default("avance"),
  number: integer("number").notNull().default(1),
  title: varchar("title", { length: 120 }).notNull().default("Facture Avance"),
  issueDate: varchar("issue_date", { length: 20 }).notNull(),
  clientName: varchar("client_name", { length: 160 }).notNull().default(""),
  clientPhone: varchar("client_phone", { length: 120 }).notNull().default(""),
  clientAddress: varchar("client_address", { length: 240 }).notNull().default(""),
  currency: varchar("currency", { length: 10 }).notNull().default("AR"),
  advanceAmount: numeric("advance_amount", { precision: 14, scale: 2 }).notNull().default("0"),
  vatRate: numeric("vat_rate", { precision: 5, scale: 2 }).notNull().default("0"),
  discount: numeric("discount", { precision: 14, scale: 2 }).notNull().default("0"),
  conditions: text("conditions").notNull().default(""),
  signatory: varchar("signatory", { length: 120 }).notNull().default("Le gérant"),
  status: varchar("status", { length: 20 }).notNull().default("brouillon"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const invoiceItems = pgTable("invoice_items", {
  id: serial("id").primaryKey(),
  invoiceId: integer("invoice_id")
    .notNull()
    .references(() => invoices.id, { onDelete: "cascade" }),
  position: integer("position").notNull().default(0),
  description: text("description").notNull().default(""),
  quantity: numeric("quantity", { precision: 12, scale: 2 }).notNull().default("1"),
  unitPrice: numeric("unit_price", { precision: 14, scale: 2 }).notNull().default("0"),
});

export type Settings = typeof settings.$inferSelect;
export type Invoice = typeof invoices.$inferSelect;
export type InvoiceItem = typeof invoiceItems.$inferSelect;
