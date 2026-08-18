"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { PreviewCompany } from "@/components/InvoicePreview";

export type SettingsValues = PreviewCompany & {
  currency: string;
  signatory: string;
  defaultConditions: string;
};

const inputClass =
  "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none transition focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10";
const labelClass = "mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-500";

export default function SettingsForm({ initial }: { initial: SettingsValues }) {
  const router = useRouter();
  const [values, setValues] = useState<SettingsValues>(initial);
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);

  function set<K extends keyof SettingsValues>(key: K, value: SettingsValues[K]) {
    setValues((v) => ({ ...v, [key]: value }));
    setSaved(false);
  }

  function selectLogo(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) return;
    const reader = new FileReader();
    reader.addEventListener("load", () => {
      if (typeof reader.result === "string") set("logoUrl", reader.result);
    });
    reader.readAsDataURL(file);
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setSaving(true);
    await fetch("/api/settings", {
      method: "PUT",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(values),
    });
    setSaving(false);
    setSaved(true);
    router.refresh();
  }

  return (
    <form onSubmit={submit} className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
      <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-sm font-bold uppercase tracking-wide text-slate-700">
          Identité de l&apos;entreprise
        </h2>
        <div>
          <label className={labelClass}>Raison sociale</label>
          <input className={inputClass} value={values.companyName} onChange={(e) => set("companyName", e.target.value)} />
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className={labelClass}>NIF</label>
            <input className={inputClass} value={values.nif} onChange={(e) => set("nif", e.target.value)} />
          </div>
          <div>
            <label className={labelClass}>STAT</label>
            <input className={inputClass} value={values.stat} onChange={(e) => set("stat", e.target.value)} />
          </div>
          <div>
            <label className={labelClass}>RCS</label>
            <input className={inputClass} value={values.rcs} onChange={(e) => set("rcs", e.target.value)} />
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className={labelClass}>Téléphones</label>
            <input className={inputClass} value={values.phone} onChange={(e) => set("phone", e.target.value)} />
          </div>
          <div>
            <label className={labelClass}>Email</label>
            <input className={inputClass} value={values.email} onChange={(e) => set("email", e.target.value)} />
          </div>
        </div>
        <div>
          <label className={labelClass}>Adresse</label>
          <input className={inputClass} value={values.address} onChange={(e) => set("address", e.target.value)} />
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className={labelClass}>Logo</label>
            <label className="flex cursor-pointer items-center justify-center rounded-lg border border-dashed border-slate-300 bg-slate-50 px-3 py-2 text-sm font-semibold text-slate-700 transition hover:border-slate-900 hover:bg-white">
              Choisir une image
              <input className="sr-only" type="file" accept="image/*" onChange={selectLogo} />
            </label>
          </div>
          <div>
            <label className={labelClass}>Devise</label>
            <input className={inputClass} value={values.currency} onChange={(e) => set("currency", e.target.value)} />
          </div>
          <div>
            <label className={labelClass}>Signataire</label>
            <input className={inputClass} value={values.signatory} onChange={(e) => set("signatory", e.target.value)} />
          </div>
        </div>
        <div>
          <label className={labelClass}>Conditions par défaut</label>
          <textarea
            rows={6}
            className={`${inputClass} text-xs`}
            value={values.defaultConditions}
            onChange={(e) => set("defaultConditions", e.target.value)}
          />
        </div>
        <div className="flex items-center gap-3">
          <button
            type="submit"
            disabled={saving}
            className="rounded-xl bg-red-600 px-5 py-2.5 text-sm font-bold text-white shadow hover:bg-red-700 disabled:opacity-60"
          >
            {saving ? "Enregistrement…" : "Enregistrer"}
          </button>
          {saved ? <span className="text-sm font-semibold text-emerald-600">Enregistré ✓</span> : null}
        </div>
      </div>

      <aside className="h-fit rounded-2xl border border-slate-200 bg-white p-6 text-sm shadow-sm">
        <h3 className="text-sm font-bold uppercase tracking-wide text-slate-700">Aperçu en-tête</h3>
        <div className="mt-4 flex flex-col items-center gap-2 text-center">
          {values.logoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={values.logoUrl} alt="logo" className="h-20 w-20 object-contain" />
          ) : null}
          <p className="font-bold">{values.companyName}</p>
          <p className="text-xs text-slate-500">NIF : {values.nif}</p>
          <p className="text-xs text-slate-500">STAT : {values.stat}</p>
          <p className="text-xs text-slate-500">RCS : {values.rcs}</p>
          <p className="text-xs text-slate-500">{values.phone}</p>
          <p className="text-xs text-slate-500">{values.email}</p>
          <p className="text-xs text-slate-500">{values.address}</p>
        </div>
      </aside>
    </form>
  );
}
