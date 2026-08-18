import fs from "node:fs/promises";
import path from "node:path";
import React from "react";
import { renderToBuffer, type DocumentProps } from "@react-pdf/renderer";
import { getInvoice, getSettings } from "@/lib/data";
import { invoiceReference } from "@/lib/invoice";
import InvoiceDocument from "@/pdf/InvoiceDocument";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ id: string }> };

async function loadLogo(logoUrl: string): Promise<string | undefined> {
  try {
    if (!logoUrl) return undefined;
    if (logoUrl.startsWith("data:image/")) return logoUrl;
    if (logoUrl.startsWith("http")) return logoUrl;
    const file = path.join(process.cwd(), "public", logoUrl.replace(/^\//, ""));
    const buffer = await fs.readFile(file);
    const ext = path.extname(file).toLowerCase() === ".jpg" ? "jpeg" : "png";
    return `data:image/${ext};base64,${buffer.toString("base64")}`;
  } catch {
    return undefined;
  }
}

export async function GET(request: Request, { params }: Ctx) {
  const { id } = await params;
  const invoice = await getInvoice(Number(id));
  if (!invoice) {
    return new Response(JSON.stringify({ error: "Introuvable" }), {
      status: 404,
      headers: { "content-type": "application/json" },
    });
  }
  const company = await getSettings();
  const logo = await loadLogo(company.logoUrl);

  const element = React.createElement(InvoiceDocument, {
      invoice: {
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
        items: invoice.items.map((item) => ({
          description: item.description,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
        })),
      },
      company: {
        companyName: company.companyName,
        nif: company.nif,
        stat: company.stat,
        rcs: company.rcs,
        phone: company.phone,
        email: company.email,
        address: company.address,
      },
    logo,
  }) as unknown as React.ReactElement<DocumentProps>;

  const buffer = await renderToBuffer(element);

  const filename = `${invoiceReference(invoice.type, invoice.number).replace(/[^A-Za-z0-9]+/g, "-")}.pdf`;
  const download = new URL(request.url).searchParams.get("download") === "1";

  return new Response(new Uint8Array(buffer), {
    headers: {
      "content-type": "application/pdf",
      "content-disposition": `${download ? "attachment" : "inline"}; filename="${filename}"`,
      "cache-control": "no-store",
    },
  });
}
