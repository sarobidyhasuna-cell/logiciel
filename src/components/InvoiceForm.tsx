"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import InvoicePreview, { type PreviewCompany } from "@/components/InvoicePreview";
import {
  INVOICE_TYPE_LIST,
  computeTotals,
  formatMoney,
  typeMeta,
} from "@/lib/invoice";

type ItemForm = { description: string; quantity: string; unitPrice: string };

export type InvoiceFormValues = {
  id?: number;
  type: string;
  number: number;
  title: string;
  issueDate: string;
  clientName: string;
  clientPhone: string;
  clientAddress: string;
  currency: string;
  advanceAmount: string;
  vatRate: string;
  discount: string;
  conditions: string;
  signatory: string;
  status: string;
  items: ItemForm[];
};

const inputClass =
  "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none transition focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10";
const labelClass = "mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-500";

export default function InvoiceForm({
  company,
  initial,
  mode,
}: {
  company: PreviewCompany;
  initial: InvoiceFormValues;
  mode: "create" | "edit";
}) {
  const router = useRouter();
  const [values, setValues] = useState<InvoiceFormValues>(initial);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const meta = typeMeta(values.type);

  useEffect(() => {
    if (mode !== "create") return;
    let cancelled = false;
    fetch(`/api/invoices?nextNumberFor=${values.type}`)
      .then((r) => r.json())
      .then((data: { number?: number }) => {
        if (!cancelled && data.number) {
          setValues((v) => ({ ...v, number: data.number as number }));
        }
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [values.type, mode]);

  const totals = useMemo(
    () =>
      computeTotals(values.type, values.items, {
        advanceAmount: values.advanceAmount,
        vatRate: values.vatRate,
        discount: values.discount,
      }),
    [values],
  );

  function set<K extends keyof InvoiceFormValues>(key: K, value: InvoiceFormValues[K]) {
    setValues((v) => ({ ...v, [key]: value }));
  }

  function setItem(index: number, patch: Partial<ItemForm>) {
    setValues((v) => ({
      ...v,
      items: v.items.map((it, i) => (i === index ? { ...it, ...patch } : it)),
    }));
  }

  function addItem() {
    setValues((v) => ({ ...v, items: [...v.items, { description: "", quantity: "1", unitPrice: "0" }] }));
  }

  function removeItem(index: number) {
    setValues((v) => ({ ...v, items: v.items.filter((_, i) => i !== index) }));
  }

  function changeType(nextType: string) {
    const nextMeta = typeMeta(nextType);
    setValues((v) => ({
      ...v,
      type: nextType,
      title: nextMeta.title,
    }));
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const url = mode === "create" ? "/api/invoices" : `/api/invoices/${values.id}`;
      const res = await fetch(url, {
        method: mode === "create" ? "POST" : "PUT",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(values),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error ?? "Erreur");
      router.push(`/invoices/${data.invoice.id}`);
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Erreur inconnue");
      setSaving(false);
    }
  }

  return (
    <form onSubmit={submit} className="grid gap-8 xl:grid-cols-[minmax(0,460px)_minmax(0,1fr)]">
      <div className="space-y-6">
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h3 className="mb-4 text-sm font-bold uppercase tracking-wide text-slate-700">
            Type de facture
          </h3>
          <div className="grid grid-cols-2 gap-2">
            {INVOICE_TYPE_LIST.map((t) => (
              <button
                type="button"
                key={t.key}
                onClick={() => changeType(t.key)}
                className={`rounded-xl border px-3 py-2 text-left text-sm transition ${
                  values.type === t.key
                    ? "border-transparent text-white shadow"
                    : "border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-400"
                }`}
                style={values.type === t.key ? { backgroundColor: t.accent } : undefined}
              >
                <span className="block font-semibold">{t.label}</span>
                <span className="block text-[11px] opacity-80">{t.prefix}</span>
              </button>
            ))}
          </div>
          <p className="mt-3 text-xs text-slate-500">{meta.description}</p>
        </section>

        <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h3 className="text-sm font-bold uppercase tracking-wide text-slate-700">En-tête</h3>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelClass}>Titre affiché</label>
              <input className={inputClass} value={values.title} onChange={(e) => set("title", e.target.value)} />
            </div>
            <div>
              <label className={labelClass}>Numéro</label>
              <input
                type="number"
                min={1}
                className={inputClass}
                value={values.number}
                onChange={(e) => set("number", Number(e.target.value))}
              />
            </div>
            <div>
              <label className={labelClass}>Date</label>
              <input
                type="date"
                className={inputClass}
                value={values.issueDate}
                onChange={(e) => set("issueDate", e.target.value)}
              />
            </div>
            <div>
              <label className={labelClass}>Devise</label>
              <input className={inputClass} value={values.currency} onChange={(e) => set("currency", e.target.value)} />
            </div>
          </div>
        </section>

        <section className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h3 className="text-sm font-bold uppercase tracking-wide text-slate-700">Client</h3>
          <div>
            <label className={labelClass}>Nom du client</label>
            <input
              className={inputClass}
              value={values.clientName}
              onChange={(e) => set("clientName", e.target.value)}
              placeholder="Name client"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelClass}>Téléphone</label>
              <input
                className={inputClass}
                value={values.clientPhone}
                onChange={(e) => set("clientPhone", e.target.value)}
                placeholder="020 76 436 75"
              />
            </div>
            <div>
              <label className={labelClass}>Adresse</label>
              <input
                className={inputClass}
                value={values.clientAddress}
                onChange={(e) => set("clientAddress", e.target.value)}
              />
            </div>
          </div>
        </section>

        <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold uppercase tracking-wide text-slate-700">Prestations</h3>
            <button
              type="button"
              onClick={addItem}
              className="rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-700"
            >
              + Ligne
            </button>
          </div>
          {values.items.map((item, index) => (
            <div key={index} className="rounded-xl border border-slate-200 bg-slate-50 p-3">
              <label className={labelClass}>Description (une ligne par point)</label>
              <textarea
                rows={5}
                className={`${inputClass} font-mono text-xs`}
                value={item.description}
                onChange={(e) => setItem(index, { description: e.target.value })}
                placeholder={"Développement d'un Site dynamique comprenant :\n• Design 100% responsive"}
              />
              <div className="mt-2 grid grid-cols-3 gap-2">
                <div>
                  <label className={labelClass}>Quantité</label>
                  <input
                    type="number"
                    step="0.01"
                    className={inputClass}
                    value={item.quantity}
                    onChange={(e) => setItem(index, { quantity: e.target.value })}
                  />
                </div>
                <div>
                  <label className={labelClass}>Prix unitaire</label>
                  <input
                    type="number"
                    step="0.01"
                    className={inputClass}
                    value={item.unitPrice}
                    onChange={(e) => setItem(index, { unitPrice: e.target.value })}
                  />
                </div>
                <div className="flex flex-col justify-end">
                  <span className="mb-2 text-right text-sm font-semibold">
                    {formatMoney(Number(item.quantity || 0) * Number(item.unitPrice || 0))} {values.currency}
                  </span>
                  <button
                    type="button"
                    onClick={() => removeItem(index)}
                    className="rounded-lg border border-red-200 px-2 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50"
                  >
                    Supprimer
                  </button>
                </div>
              </div>
            </div>
          ))}
        </section>

        <section className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h3 className="text-sm font-bold uppercase tracking-wide text-slate-700">Montants</h3>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className={labelClass}>Remise</label>
              <input
                type="number"
                step="0.01"
                className={inputClass}
                value={values.discount}
                onChange={(e) => set("discount", e.target.value)}
              />
            </div>
            <div>
              <label className={labelClass}>TVA %</label>
              <input
                type="number"
                step="0.01"
                className={inputClass}
                value={values.vatRate}
                onChange={(e) => set("vatRate", e.target.value)}
              />
            </div>
            <div>
              <label className={labelClass}>Avance reçue</label>
              <input
                type="number"
                step="0.01"
                className={inputClass}
                value={values.advanceAmount}
                onChange={(e) => set("advanceAmount", e.target.value)}
                disabled={!meta.showAdvance}
              />
            </div>
          </div>
          <dl className="rounded-xl bg-slate-900 p-4 text-sm text-white">
            <div className="flex justify-between py-0.5">
              <dt>Total</dt>
              <dd className="font-semibold">{formatMoney(totals.total)} {values.currency}</dd>
            </div>
            {meta.showAdvance ? (
              <>
                <div className="flex justify-between py-0.5">
                  <dt>Avance</dt>
                  <dd>{formatMoney(totals.advance)} {values.currency}</dd>
                </div>
                <div className="flex justify-between py-0.5">
                  <dt>Restant</dt>
                  <dd>{formatMoney(totals.remaining)} {values.currency}</dd>
                </div>
              </>
            ) : null}
            <div className="mt-2 flex justify-between border-t border-white/20 pt-2 text-base">
              <dt className="font-semibold">À payer sur ce document</dt>
              <dd className="font-bold">{formatMoney(totals.due)} {values.currency}</dd>
            </div>
          </dl>
        </section>

        <section className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h3 className="text-sm font-bold uppercase tracking-wide text-slate-700">Conditions & signature</h3>
          <textarea
            rows={6}
            className={`${inputClass} text-xs`}
            value={values.conditions}
            onChange={(e) => set("conditions", e.target.value)}
          />
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelClass}>Signataire</label>
              <input
                className={inputClass}
                value={values.signatory}
                onChange={(e) => set("signatory", e.target.value)}
              />
            </div>
            <div>
              <label className={labelClass}>Statut</label>
              <select className={inputClass} value={values.status} onChange={(e) => set("status", e.target.value)}>
                <option value="brouillon">Brouillon</option>
                <option value="envoyee">Envoyée</option>
                <option value="payee">Payée</option>
                <option value="annulee">Annulée</option>
              </select>
            </div>
          </div>
        </section>

        {error ? <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p> : null}

        <div className="flex gap-3">
          <button
            type="submit"
            disabled={saving}
            className="flex-1 rounded-xl bg-red-600 px-5 py-3 text-sm font-bold text-white shadow-lg transition hover:bg-red-700 disabled:opacity-60"
          >
            {saving ? "Enregistrement…" : mode === "create" ? "Créer la facture" : "Mettre à jour"}
          </button>
          <button
            type="button"
            onClick={() => router.back()}
            className="rounded-xl border border-slate-300 px-5 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-100"
          >
            Annuler
          </button>
        </div>
      </div>

      <div className="xl:sticky xl:top-6 xl:h-fit">
        <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-slate-500">
          Aperçu en direct
        </p>
        <div className="overflow-x-auto rounded-2xl bg-slate-200 p-4">
          <InvoicePreview invoice={values} company={company} />
        </div>
      </div>
    </form>
  );
}
