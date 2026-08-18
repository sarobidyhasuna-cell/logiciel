import { notFound } from "next/navigation";
import InvoiceForm, { type InvoiceFormValues } from "@/components/InvoiceForm";
import { getInvoice, getSettings } from "@/lib/data";
import { invoiceReference } from "@/lib/invoice";

export const dynamic = "force-dynamic";

export default async function EditInvoicePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const invoice = await getInvoice(Number(id));
  if (!invoice) notFound();
  const settings = await getSettings();

  const initial: InvoiceFormValues = {
    id: invoice.id,
    type: invoice.type,
    number: invoice.number,
    title: invoice.title,
    issueDate: invoice.issueDate,
    clientName: invoice.clientName,
    clientPhone: invoice.clientPhone,
    clientAddress: invoice.clientAddress,
    currency: invoice.currency,
    advanceAmount: String(invoice.advanceAmount),
    vatRate: String(invoice.vatRate),
    discount: String(invoice.discount),
    conditions: invoice.conditions,
    signatory: invoice.signatory,
    status: invoice.status,
    items: invoice.items.map((item) => ({
      description: item.description,
      quantity: String(item.quantity),
      unitPrice: String(item.unitPrice),
    })),
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-black">
          Modifier {invoiceReference(invoice.type, invoice.number)}
        </h1>
        <p className="text-sm text-slate-500">Les modifications sont visibles instantanément.</p>
      </div>
      <InvoiceForm mode="edit" initial={initial} company={{ ...settings }} />
    </div>
  );
}
