import SettingsForm from "@/components/SettingsForm";
import { getSettings } from "@/lib/data";

export const dynamic = "force-dynamic";

export default async function SettingsPage() {
  const settings = await getSettings();
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-black">Paramètres de l&apos;entreprise</h1>
        <p className="text-sm text-slate-500">
          Ces informations apparaissent sur toutes les factures et les PDF générés.
        </p>
      </div>
      <SettingsForm
        initial={{
          companyName: settings.companyName,
          nif: settings.nif,
          stat: settings.stat,
          rcs: settings.rcs,
          phone: settings.phone,
          email: settings.email,
          address: settings.address,
          logoUrl: settings.logoUrl,
          currency: settings.currency,
          signatory: settings.signatory,
          defaultConditions: settings.defaultConditions,
        }}
      />
    </div>
  );
}
