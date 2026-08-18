export type InvoiceType = "proforma" | "avance" | "solde" | "definitive" | "facture";

export type InvoiceTypeMeta = {
  key: InvoiceType;
  label: string;
  title: string;
  prefix: string;
  accent: string;
  showAdvance: boolean;
  description: string;
};

export const INVOICE_TYPES: Record<InvoiceType, InvoiceTypeMeta> = {
  proforma: {
    key: "proforma",
    label: "Facture Proforma",
    title: "Facture Proforma",
    prefix: "PROFORMA",
    accent: "#1D4ED8",
    showAdvance: false,
    description: "Devis / offre commerciale sans valeur comptable.",
  },
  avance: {
    key: "avance",
    label: "Facture Avance",
    title: "Facture Avance",
    prefix: "FACTAVC",
    accent: "#E30613",
    showAdvance: true,
    description: "Facture d'acompte : montant avancé par le client.",
  },
  solde: {
    key: "solde",
    label: "Facture Solde",
    title: "Facture Solde",
    prefix: "FACTSLD",
    accent: "#0F766E",
    showAdvance: true,
    description: "Reste à payer après le versement de l'avance.",
  },
  definitive: {
    key: "definitive",
    label: "Facture Définitive",
    title: "Facture Définitive",
    prefix: "FACTDEF",
    accent: "#7C3AED",
    showAdvance: true,
    description: "Facture finale récapitulant toute la prestation.",
  },
  facture: {
    key: "facture",
    label: "Facture",
    title: "Facture",
    prefix: "FACT",
    accent: "#B45309",
    showAdvance: false,
    description: "Facture simple standard.",
  },
};

export const INVOICE_TYPE_LIST = Object.values(INVOICE_TYPES);

export function isInvoiceType(value: string): value is InvoiceType {
  return value in INVOICE_TYPES;
}

export function typeMeta(value: string): InvoiceTypeMeta {
  return isInvoiceType(value) ? INVOICE_TYPES[value] : INVOICE_TYPES.facture;
}

export function invoiceReference(type: string, num: number): string {
  return `${typeMeta(type).prefix} N° ${String(num).padStart(3, "0")}`;
}

export type LineInput = {
  description: string;
  quantity: number | string;
  unitPrice: number | string;
};

export type Totals = {
  subtotal: number;
  discount: number;
  vat: number;
  total: number;
  advance: number;
  remaining: number;
  /** Montant réellement facturé par ce document */
  due: number;
};

export function num(value: unknown): number {
  const n = typeof value === "number" ? value : Number.parseFloat(String(value ?? "0"));
  return Number.isFinite(n) ? n : 0;
}

export function computeTotals(
  type: string,
  items: LineInput[],
  opts: { advanceAmount?: number | string; vatRate?: number | string; discount?: number | string },
): Totals {
  const subtotal = items.reduce((acc, it) => acc + num(it.quantity) * num(it.unitPrice), 0);
  const discount = num(opts.discount);
  const base = Math.max(subtotal - discount, 0);
  const vat = (base * num(opts.vatRate)) / 100;
  const total = base + vat;
  const advance = Math.min(num(opts.advanceAmount), total);
  const remaining = Math.max(total - advance, 0);

  let due = total;
  if (type === "avance") due = advance;
  else if (type === "solde") due = remaining;

  return { subtotal, discount, vat, total, advance, remaining, due };
}

export function formatMoney(value: number): string {
  const rounded = Math.round(value * 100) / 100;
  const [intPart, decPart] = rounded.toFixed(Number.isInteger(rounded) ? 0 : 2).split(".");
  const spaced = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, " ");
  return decPart ? `${spaced},${decPart}` : spaced;
}

export function formatDateFr(iso: string): string {
  const [y, m, d] = iso.split("-");
  if (!y || !m || !d) return iso;
  return `${d}/${m}/${y}`;
}

/* ---------------- Nombres en lettres (français) ---------------- */

const UNITS = [
  "zéro",
  "un",
  "deux",
  "trois",
  "quatre",
  "cinq",
  "six",
  "sept",
  "huit",
  "neuf",
  "dix",
  "onze",
  "douze",
  "treize",
  "quatorze",
  "quinze",
  "seize",
  "dix-sept",
  "dix-huit",
  "dix-neuf",
];

const TENS: Record<number, string> = {
  2: "vingt",
  3: "trente",
  4: "quarante",
  5: "cinquante",
  6: "soixante",
  7: "soixante",
  8: "quatre-vingt",
  9: "quatre-vingt",
};

function belowHundred(n: number): string {
  if (n < 20) return UNITS[n];
  const tens = Math.floor(n / 10);
  const unit = n % 10;
  const base = TENS[tens];
  if (tens === 7 || tens === 9) {
    const rest = UNITS[10 + unit];
    if (tens === 7) return unit === 1 ? "soixante-et-onze" : `soixante-${rest}`;
    return `quatre-vingt-${rest}`;
  }
  if (unit === 0) return tens === 8 ? "quatre-vingts" : base;
  if (unit === 1 && tens !== 8) return `${base}-et-un`;
  return `${base}-${UNITS[unit]}`;
}

function belowThousand(n: number): string {
  if (n < 100) return belowHundred(n);
  const hundreds = Math.floor(n / 100);
  const rest = n % 100;
  const head = hundreds === 1 ? "cent" : `${UNITS[hundreds]}-cent`;
  if (rest === 0) return hundreds === 1 ? "cent" : `${head}s`;
  return `${head}-${belowHundred(rest)}`;
}

export function numberToFrenchWords(value: number): string {
  const n = Math.floor(Math.abs(value));
  if (n === 0) return "zéro";

  const scales: Array<[number, string, string]> = [
    [1_000_000_000, "milliard", "milliards"],
    [1_000_000, "million", "millions"],
    [1_000, "mille", "mille"],
  ];

  let rest = n;
  const parts: string[] = [];

  for (const [scale, singular, plural] of scales) {
    const count = Math.floor(rest / scale);
    if (count > 0) {
      if (scale === 1_000) {
        parts.push(count === 1 ? "mille" : `${belowThousand(count)}-mille`);
      } else {
        parts.push(`${belowThousand(count)}-${count > 1 ? plural : singular}`);
      }
      rest %= scale;
    }
  }
  if (rest > 0) parts.push(belowThousand(rest));

  const words = parts.join("-");
  return words.charAt(0).toUpperCase() + words.slice(1);
}

export function amountInWords(value: number, currency = "Ariary"): string {
  const decimals = Math.round((Math.abs(value) - Math.floor(Math.abs(value))) * 100);
  const main = `${numberToFrenchWords(value)} ${currency}`;
  if (decimals > 0) return `${main} et ${numberToFrenchWords(decimals)} centimes`;
  return main;
}

export function statementSentence(
  type: string,
  amount: number,
  currency: string,
  currencyLabel = "Ariary",
): string {
  const label =
    type === "avance"
      ? "La présente facture avance payé est arrêtée à la somme totale de"
      : type === "solde"
        ? "La présente facture solde est arrêtée à la somme totale de"
        : type === "proforma"
          ? "La présente facture proforma est arrêtée à la somme totale de"
          : type === "definitive"
            ? "La présente facture définitive est arrêtée à la somme totale de"
            : "La présente facture est arrêtée à la somme totale de";
  return `${label} : ${amountInWords(amount, currencyLabel).toLowerCase()} (${formatMoney(amount)} ${currency}).`;
}

export const DEFAULT_CONDITIONS = `Conditions :
Eray Digital est responsable du renouvellement des sites en cas de piratage
Conditions de renouvellement annuel :
• Hébergement, nom de domaine, maintenance et sécurisation du site : 400 Ar/an/plateforme.`;
