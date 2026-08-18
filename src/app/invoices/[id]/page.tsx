import Link from "next/link";
import { notFound } from "next/navigation";
import DeleteInvoiceButton from "@/components/DeleteInvoiceButton";
import InvoicePreview from "@/components/InvoicePreview";
import PrintButton from "@/components/PrintButton";
import { getInvoice, getSettings } from "@/lib/data";
import { invoiceReference } from "@/lib/invoice";

export const dynamic = "force-dynamic";

export default async function InvoiceViewPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const invoice = await getInvoice(Number(id));
  if (!invoice) notFound();
  const settings = await getSettings();

  return (
    <div className="space-y-6">
      <div className="no-print flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link href="/" className="text-xs font-semibold text-slate-500 hover:underline">
            ← Retour au tableau de bord
          </Link>
          <h1 className="mt-1 text-2xl font-black">
            {invoiceReference(invoice.type, invoice.number)}
          </h1>
          <p className="text-sm text-slate-500">{invoice.clientName}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <PrintButton />
          <a
            href={`/api/invoices/${invoice.id}/pdf`}
            target="_blank"
            rel="noreferrer"
            className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100"
          >
            Voir le PDF
          </a>
          <a
            href={`/api/invoices/${invoice.id}/pdf?download=1`}
            className="rounded-xl bg-red-600 px-4 py-2 text-sm font-bold text-white shadow hover:bg-red-700"
          >
            Télécharger le PDF
          </a>
          <Link
            href={`/invoices/${invoice.id}/edit`}
            className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold hover:bg-slate-100"
          >
            Modifier
          </Link>
          <DeleteInvoiceButton
            id={invoice.id}
            className="rounded-xl border border-red-200 bg-white px-4 py-2 text-sm font-semibold text-red-600 hover:bg-red-50"
          />
        </div>
      </div>

      <div className="print-area overflow-x-auto rounded-2xl bg-slate-200 p-6">
        <InvoicePreview
          invoice={{
            type: invoice.type,
            number: invoice.number,
            title: invoice.title,
            issueDate: invoice.issueDate,
            clientName: invoice.clientName,
            clientPhone: invoice.clientPhone,
            clientAddress: invoice.clientAddress,
            currency: invoice.currency,
            advanceAmount: invoice.advanceAmount,
            vatRate: invoice.vatRate,
            discount: invoice.discount,
            conditions: invoice.conditions,
            signatory: invoice.signatory,
            items: invoice.items,
          }}
          company={{ ...settings }}
        />
      </div>
    </div>
  );
}
