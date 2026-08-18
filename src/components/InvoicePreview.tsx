import {
  computeTotals,
  amountInWords,
  formatDateFr,
  formatMoney,
  invoiceReference,
  num,
  statementSentence,
  typeMeta,
} from "@/lib/invoice";

export type PreviewInvoice = {
  type: string;
  number: number;
  title: string;
  issueDate: string;
  clientName: string;
  clientPhone: string;
  clientAddress: string;
  currency: string;
  advanceAmount: string | number;
  vatRate: string | number;
  discount: string | number;
  conditions: string;
  signatory: string;
  items: Array<{ description: string; quantity: string | number; unitPrice: string | number }>;
};

export type PreviewCompany = {
  companyName: string;
  nif: string;
  stat: string;
  rcs: string;
  phone: string;
  email: string;
  address: string;
  logoUrl: string;
};

export default function InvoicePreview({
  invoice,
  company,
}: {
  invoice: PreviewInvoice;
  company: PreviewCompany;
}) {
  const meta = typeMeta(invoice.type);
  const totals = computeTotals(invoice.type, invoice.items, {
    advanceAmount: invoice.advanceAmount,
    vatRate: invoice.vatRate,
    discount: invoice.discount,
  });
  const currency = invoice.currency || "AR";

  return (
    <div
      id="invoice-sheet"
      className="relative mx-auto w-full max-w-[820px] overflow-hidden bg-white text-[#152747] shadow-xl print:shadow-none"
      style={{ aspectRatio: "auto" }}
    >
      {/* Wave header */}
      <div className="relative h-[150px]">
        <svg
          viewBox="0 0 600 170"
          preserveAspectRatio="none"
          className="absolute inset-0 h-[170px] w-full"
        >
          <path d="M0,0 L600,0 L600,60 C470,60 430,132 300,132 C170,132 120,86 0,120 Z" fill="#BFBFBF" />
          <path
            d="M0,0 L600,0 L600,42 C470,42 430,112 300,112 C170,112 120,66 0,100 Z"
            fill={meta.accent}
          />
        </svg>
        <div className="absolute inset-x-0 top-9 flex items-center justify-between px-9">
          <h2 className="text-2xl font-extrabold text-white drop-shadow-sm">
            {invoice.title || meta.title}
          </h2>
          <span
            className="rounded-xl px-6 py-2 text-lg font-extrabold tracking-wide text-white shadow"
            style={{ backgroundColor: meta.accent }}
          >
            {invoiceReference(invoice.type, invoice.number)}
          </span>
        </div>
      </div>

      <div className="px-9 pb-10">
        <div className="flex justify-end">
          {company.logoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={company.logoUrl} alt="logo" className="-mt-6 h-24 w-24 object-contain" />
          ) : null}
        </div>

        <p className="-mt-6 text-sm font-bold">Le {formatDateFr(invoice.issueDate)}</p>

        <div className="mt-6 grid grid-cols-2 gap-8 text-[13px]">
          <div>
            <p className="text-[15px] font-bold">{invoice.clientName || "Nom du client"}</p>
            {invoice.clientPhone ? <p>{invoice.clientPhone}</p> : null}
            {invoice.clientAddress ? <p>{invoice.clientAddress}</p> : null}
          </div>
          <div>
            <p className="text-[15px] font-bold">{company.companyName}</p>
            {company.nif ? <p>NIF : {company.nif}</p> : null}
            {company.stat ? <p>STAT : {company.stat}</p> : null}
            {company.rcs ? <p>RCS : {company.rcs}</p> : null}
            {company.phone ? <p>{company.phone}</p> : null}
            {company.email ? <p className="break-all">{company.email}</p> : null}
            {company.address ? <p>{company.address}</p> : null}
          </div>
        </div>

        <div
          className="mt-6 grid grid-cols-[1fr_90px_120px_120px] items-start gap-2 rounded-xl border-2 px-4 py-3 text-[14px] font-bold"
          style={{ borderColor: meta.accent }}
        >
          <span>Description</span>
          <span className="text-right">Quantité</span>
          <span className="text-right">Prix unitaire</span>
          <span className="text-right leading-tight">
            Total
            <br />
            en {currency}
          </span>
        </div>

        <div className="divide-y divide-slate-100">
          {invoice.items.length === 0 ? (
            <p className="px-4 py-4 text-sm italic text-slate-400">Aucune ligne de prestation.</p>
          ) : (
            invoice.items.map((item, index) => (
              <div
                key={index}
                className="grid grid-cols-[1fr_90px_120px_120px] gap-2 px-4 py-3 text-[13.5px]"
              >
                <p className="whitespace-pre-line leading-6">{item.description}</p>
                <span className="text-right">{formatMoney(num(item.quantity))}</span>
                <span className="text-right">{formatMoney(num(item.unitPrice))}</span>
                <span className="text-right">
                  {formatMoney(num(item.quantity) * num(item.unitPrice))}
                </span>
              </div>
            ))
          )}
        </div>

        <div className="mt-6 space-y-1 px-4 text-[14px]">
          {totals.discount > 0 ? (
            <Row label="Remise" value={`- ${formatMoney(totals.discount)}`} />
          ) : null}
          {totals.vat > 0 ? (
            <Row label={`TVA (${formatMoney(num(invoice.vatRate))} %)`} value={formatMoney(totals.vat)} />
          ) : null}
          <Row label="PRIX TOTAUX" value={formatMoney(totals.total)} />
          <p className="pt-2 text-right text-xs italic text-slate-600">
            En lettres : {amountInWords(totals.due, currency)}
          </p>
          {meta.showAdvance ? (
            <>
              <Row label="Avance reçu" value={formatMoney(totals.advance)} />
              <Row label="Restant" value={formatMoney(totals.remaining)} />
            </>
          ) : null}
        </div>

        <p className="mt-6 text-center text-[13.5px] leading-6">
          {statementSentence(invoice.type, totals.due, currency)}
        </p>

        {invoice.conditions ? (
          <div className="mt-1 whitespace-pre-line text-center text-[13.5px] leading-6">
            {invoice.conditions}
          </div>
        ) : null}

        <p className="mt-10 text-right text-[15px] font-bold">{invoice.signatory || "Le gérant"}</p>
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between">
      <span>{label}</span>
      <span>{value}</span>
    </div>
  );
}
