import type { Metadata } from "next";
import type { ReactNode } from "react";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "Eray Facturation — Gestion de factures",
  description:
    "Logiciel de facturation : facture, proforma, avance, solde et définitive avec export PDF.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="fr">
      <body className="min-h-screen bg-slate-100 text-slate-900 antialiased">
        <header className="no-print sticky top-0 z-40 border-b border-slate-200 bg-white/90 backdrop-blur">
          <div className="mx-auto flex max-w-[1500px] items-center justify-between px-6 py-3">
            <Link href="/" className="flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-red-600 text-lg font-black text-white">
                E
              </span>
              <span>
                <span className="block text-sm font-black uppercase tracking-wide">Eray Facturation</span>
                <span className="block text-[11px] text-slate-500">Factures • Proforma • Avance • Solde</span>
              </span>
            </Link>
            <nav className="flex items-center gap-2 text-sm font-semibold">
              <Link href="/" className="rounded-lg px-3 py-2 text-slate-600 hover:bg-slate-100">
                Tableau de bord
              </Link>
              <Link href="/settings" className="rounded-lg px-3 py-2 text-slate-600 hover:bg-slate-100">
                Paramètres
              </Link>
              <Link
                href="/invoices/new"
                className="rounded-lg bg-red-600 px-4 py-2 text-white shadow hover:bg-red-700"
              >
                + Nouvelle facture
              </Link>
            </nav>
          </div>
        </header>
        <main className="mx-auto max-w-[1500px] px-6 py-8">{children}</main>
      </body>
    </html>
  );
}
