import InvoiceForm, { type InvoiceFormValues } from "@/components/InvoiceForm";
import { getSettings, nextNumberFor } from "@/lib/data";
import { typeMeta } from "@/lib/invoice";

export const dynamic = "force-dynamic";

export default async function NewInvoicePage({
  searchParams,
}: {
  searchParams: Promise<{ type?: string }>;
}) {
  const { type } = await searchParams;
  const settings = await getSettings();
  const meta = typeMeta(type ?? "avance");
  const number = await nextNumberFor(meta.key);

  const initial: InvoiceFormValues = {
    type: meta.key,
    number,
    title: meta.title,
    issueDate: new Date().toISOString().slice(0, 10),
    clientName: "",
    clientPhone: "",
    clientAddress: "",
    currency: settings.currency || "AR",
    advanceAmount: "0",
    vatRate: "0",
    discount: "0",
    conditions: settings.defaultConditions,
    signatory: settings.signatory,
    status: "brouillon",
    items: [{ description: "", quantity: "1", unitPrice: "0" }],
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-black">Nouvelle facture</h1>
        <p className="text-sm text-slate-500">
          Choisissez le type, remplissez les champs et visualisez le rendu en direct.
        </p>
      </div>
      <InvoiceForm mode="create" initial={initial} company={{ ...settings }} />
    </div>
  );
}
