import Link from "next/link";
import DeleteInvoiceButton from "@/components/DeleteInvoiceButton";
import { listInvoices } from "@/lib/data";
import {
  INVOICE_TYPE_LIST,
  computeTotals,
  formatDateFr,
  formatMoney,
  invoiceReference,
  typeMeta,
} from "@/lib/invoice";

export const dynamic = "force-dynamic";

const STATUS_STYLES: Record<string, string> = {
  brouillon: "bg-slate-100 text-slate-600",
  envoyee: "bg-blue-100 text-blue-700",
  payee: "bg-emerald-100 text-emerald-700",
  annulee: "bg-red-100 text-red-700",
};

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ type?: string }>;
}) {
  const { type } = await searchParams;
  const all = await listInvoices();
  const invoices = type ? all.filter((i) => i.type === type) : all;

  const enriched = all.map((inv) => ({
    inv,
    totals: computeTotals(inv.type, inv.items, {
      advanceAmount: inv.advanceAmount,
      vatRate: inv.vatRate,
      discount: inv.discount,
    }),
  }));

  const grandTotal = enriched
    .filter((e) => e.inv.type !== "proforma")
    .reduce((acc, e) => acc + e.totals.total, 0);
  const encaisse = enriched.reduce(
    (acc, e) => acc + (e.inv.type === "avance" ? e.totals.advance : 0),
    0,
  );
  const proformaCount = all.filter((i) => i.type === "proforma").length;

  return (
    <div className="space-y-8">
      <section className="rounded-3xl bg-gradient-to-r from-red-600 via-red-500 to-rose-500 p-8 text-white shadow-xl">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-white/70">Tableau de bord</p>
        <h1 className="mt-2 text-3xl font-black">Gestion complète de vos factures</h1>
        <p className="mt-2 max-w-2xl text-sm text-white/85">
          Créez des factures proforma, d&apos;avance, de solde ou définitives au format de votre charte
          graphique, puis exportez-les en PDF en un clic.
        </p>
        <div className="mt-6 grid gap-4 sm:grid-cols-4">
          <Stat label="Factures" value={String(all.length)} />
          <Stat label="Montant facturé" value={`${formatMoney(grandTotal)} Ar`} />
          <Stat label="Avances encaissées" value={`${formatMoney(encaisse)} Ar`} />
          <Stat label="Proformas" value={String(proformaCount)} />
        </div>
      </section>

      <section className="grid gap-3 md:grid-cols-5">
        {INVOICE_TYPE_LIST.map((t) => {
          const count = all.filter((i) => i.type === t.key).length;
          return (
            <Link
              key={t.key}
              href={`/invoices/new?type=${t.key}`}
              className="group rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
            >
              <span
                className="inline-block rounded-md px-2 py-1 text-[10px] font-black uppercase tracking-wide text-white"
                style={{ backgroundColor: t.accent }}
              >
                {t.prefix}
              </span>
              <p className="mt-3 text-sm font-bold text-slate-800">{t.label}</p>
              <p className="mt-1 text-xs text-slate-500">{t.description}</p>
              <p className="mt-3 text-xs font-semibold text-slate-400">{count} document(s)</p>
            </Link>
          );
        })}
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
          <h2 className="text-lg font-bold">Factures</h2>
          <div className="flex flex-wrap gap-2 text-xs font-semibold">
            <Link
              href="/"
              className={`rounded-lg px-3 py-1.5 ${!type ? "bg-slate-900 text-white" : "bg-slate-100 text-slate-600"}`}
            >
              Toutes
            </Link>
            {INVOICE_TYPE_LIST.map((t) => (
              <Link
                key={t.key}
                href={`/?type=${t.key}`}
                className={`rounded-lg px-3 py-1.5 ${
                  type === t.key ? "bg-slate-900 text-white" : "bg-slate-100 text-slate-600"
                }`}
              >
                {t.label}
              </Link>
            ))}
          </div>
        </div>

        {invoices.length === 0 ? (
          <div className="px-5 py-16 text-center">
            <p className="text-sm text-slate-500">Aucune facture pour le moment.</p>
            <Link
              href="/invoices/new"
              className="mt-4 inline-block rounded-xl bg-red-600 px-5 py-2.5 text-sm font-bold text-white"
            >
              Créer ma première facture
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-5 py-3">Référence</th>
                  <th className="px-5 py-3">Type</th>
                  <th className="px-5 py-3">Client</th>
                  <th className="px-5 py-3">Date</th>
                  <th className="px-5 py-3 text-right">Total</th>
                  <th className="px-5 py-3 text-right">À payer</th>
                  <th className="px-5 py-3">Statut</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {invoices.map((inv) => {
                  const meta = typeMeta(inv.type);
                  const totals = computeTotals(inv.type, inv.items, {
                    advanceAmount: inv.advanceAmount,
                    vatRate: inv.vatRate,
                    discount: inv.discount,
                  });
                  return (
                    <tr key={inv.id} className="hover:bg-slate-50/70">
                      <td className="px-5 py-3 font-semibold">
                        <Link href={`/invoices/${inv.id}`} className="hover:underline">
                          {invoiceReference(inv.type, inv.number)}
                        </Link>
                      </td>
                      <td className="px-5 py-3">
                        <span
                          className="rounded-md px-2 py-1 text-[10px] font-bold uppercase text-white"
                          style={{ backgroundColor: meta.accent }}
                        >
                          {meta.label}
                        </span>
                      </td>
                      <td className="px-5 py-3">{inv.clientName || "—"}</td>
                      <td className="px-5 py-3">{formatDateFr(inv.issueDate)}</td>
                      <td className="px-5 py-3 text-right">{formatMoney(totals.total)} {inv.currency}</td>
                      <td className="px-5 py-3 text-right font-semibold">
                        {formatMoney(totals.due)} {inv.currency}
                      </td>
                      <td className="px-5 py-3">
                        <span
                          className={`rounded-md px-2 py-1 text-[11px] font-semibold capitalize ${
                            STATUS_STYLES[inv.status] ?? STATUS_STYLES.brouillon
                          }`}
                        >
                          {inv.status}
                        </span>
                      </td>
                      <td className="px-5 py-3">
                        <div className="flex justify-end gap-2">
                          <Link
                            href={`/invoices/${inv.id}`}
                            className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold hover:bg-slate-100"
                          >
                            Voir
                          </Link>
                          <Link
                            href={`/invoices/${inv.id}/edit`}
                            className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold hover:bg-slate-100"
                          >
                            Modifier
                          </Link>
                          <a
                            href={`/api/invoices/${inv.id}/pdf?download=1`}
                            className="rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-700"
                          >
                            PDF
                          </a>
                          <DeleteInvoiceButton id={inv.id} />
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl bg-white/15 p-4 backdrop-blur">
      <p className="text-[11px] font-semibold uppercase tracking-wide text-white/70">{label}</p>
      <p className="mt-1 text-xl font-black">{value}</p>
    </div>
  );
}
