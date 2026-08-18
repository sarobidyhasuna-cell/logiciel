import type { Invoice, InvoiceItem, Settings } from "@/db/schema";
import { DEFAULT_CONDITIONS, typeMeta } from "@/lib/invoice";

export type FullInvoice = Invoice & { items: InvoiceItem[] };

const DEFAULT_SETTINGS: Omit<Settings, "id" | "updatedAt"> = {
  companyName: "Eray Digital S.A.R.L",
  nif: "20186406",
  stat: "63111 11 2024 0 10949",
  rcs: "2024B00929",
  phone: "+261 38 46 967 20 / +261 38 82 180 33",
  email: "eraydigital.direction@gmail.com",
  address: "IVN 68 TER ANKADITAPAKA AVARATRA",
  logoUrl: "/logo-eray.png",
  currency: "AR",
  signatory: "Le gérant",
  defaultConditions: DEFAULT_CONDITIONS,
};

const settingsStore: Settings[] = [{ id: 1, ...DEFAULT_SETTINGS, updatedAt: new Date() }];
const invoicesStore: Invoice[] = [];
const invoiceItemsStore: InvoiceItem[] = [];

export async function getSettings(): Promise<Settings> {
  return settingsStore[0];
}

export async function updateSettings(values: Partial<typeof DEFAULT_SETTINGS>): Promise<Settings> {
  Object.assign(settingsStore[0], values, { updatedAt: new Date() });
  return settingsStore[0];
}

export async function listInvoices(): Promise<FullInvoice[]> {
  return invoicesStore
    .slice()
    .sort((a, b) => b.id - a.id)
    .map((invoice) => ({
      ...invoice,
      items: invoiceItemsStore
        .filter((item) => item.invoiceId === invoice.id)
        .sort((a, b) => a.position - b.position),
    }));
}

export async function getInvoice(id: number): Promise<FullInvoice | null> {
  const invoice = invoicesStore.find((item) => item.id === id);
  if (!invoice) return null;
  return {
    ...invoice,
    items: invoiceItemsStore
      .filter((item) => item.invoiceId === id)
      .sort((a, b) => a.position - b.position),
  };
}

export async function nextNumberFor(type: string): Promise<number> {
  return Math.max(0, ...invoicesStore.filter((invoice) => invoice.type === type).map((invoice) => invoice.number)) + 1;
}

export type InvoicePayload = {
  type: string;
  number?: number;
  title?: string;
  issueDate: string;
  clientName: string;
  clientPhone?: string;
  clientAddress?: string;
  currency?: string;
  advanceAmount?: number | string;
  vatRate?: number | string;
  discount?: number | string;
  conditions?: string;
  signatory?: string;
  status?: string;
  items: Array<{ description: string; quantity: number | string; unitPrice: number | string }>;
};

function normalize(payload: InvoicePayload) {
  const meta = typeMeta(payload.type);
  return {
    type: meta.key,
    title: payload.title?.trim() || meta.title,
    issueDate: payload.issueDate,
    clientName: payload.clientName ?? "",
    clientPhone: payload.clientPhone ?? "",
    clientAddress: payload.clientAddress ?? "",
    currency: payload.currency || "AR",
    advanceAmount: String(payload.advanceAmount ?? 0),
    vatRate: String(payload.vatRate ?? 0),
    discount: String(payload.discount ?? 0),
    conditions: payload.conditions ?? "",
    signatory: payload.signatory || "Le gérant",
    status: payload.status || "brouillon",
  };
}

export async function createInvoice(payload: InvoicePayload): Promise<FullInvoice> {
  const base = normalize(payload);
  const number = payload.number && payload.number > 0 ? payload.number : await nextNumberFor(base.type);
  const invoice: Invoice = { id: nextId(invoicesStore), ...base, number, createdAt: new Date() };
  invoicesStore.push(invoice);
  insertItems(invoice.id, payload.items);
  return (await getInvoice(invoice.id)) as FullInvoice;
}

export async function updateInvoice(id: number, payload: InvoicePayload): Promise<FullInvoice | null> {
  const base = normalize(payload);
  const invoice = invoicesStore.find((item) => item.id === id);
  if (!invoice) return null;
  Object.assign(invoice, base, payload.number && payload.number > 0 ? { number: payload.number } : {});
  for (let index = invoiceItemsStore.length - 1; index >= 0; index -= 1) {
    if (invoiceItemsStore[index].invoiceId === id) invoiceItemsStore.splice(index, 1);
  }
  insertItems(id, payload.items);
  return getInvoice(id);
}

function nextId(rows: Array<{ id: number }>): number {
  return Math.max(0, ...rows.map((row) => row.id)) + 1;
}

function insertItems(
  invoiceId: number,
  items: InvoicePayload["items"],
): void {
  const rows = (items ?? [])
    .filter((it) => (it.description ?? "").trim().length > 0 || Number(it.unitPrice) > 0)
    .map((it, index) => ({
      invoiceId,
      position: index,
      description: it.description ?? "",
      quantity: String(it.quantity ?? 1),
      unitPrice: String(it.unitPrice ?? 0),
    }));
  invoiceItemsStore.push(...rows.map((row) => ({ id: nextId(invoiceItemsStore), ...row })));
}

export async function deleteInvoice(id: number): Promise<void> {
  for (let index = invoiceItemsStore.length - 1; index >= 0; index -= 1) {
    if (invoiceItemsStore[index].invoiceId === id) invoiceItemsStore.splice(index, 1);
  }
  const invoiceIndex = invoicesStore.findIndex((invoice) => invoice.id === id);
  if (invoiceIndex >= 0) invoicesStore.splice(invoiceIndex, 1);
}
