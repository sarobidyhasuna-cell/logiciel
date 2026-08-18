"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function DeleteInvoiceButton({
  id,
  label = "Supprimer",
  className,
}: {
  id: number;
  label?: string;
  className?: string;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function onDelete() {
    if (!window.confirm("Supprimer définitivement cette facture ?")) return;
    setBusy(true);
    await fetch(`/api/invoices/${id}`, { method: "DELETE" });
    router.push("/");
    router.refresh();
  }

  return (
    <button
      type="button"
      onClick={onDelete}
      disabled={busy}
      className={
        className ??
        "rounded-lg border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50 disabled:opacity-50"
      }
    >
      {busy ? "…" : label}
    </button>
  );
}
