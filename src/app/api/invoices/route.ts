import { NextResponse } from "next/server";
import { createInvoice, listInvoices, nextNumberFor, type InvoicePayload } from "@/lib/data";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const nextFor = searchParams.get("nextNumberFor");
  if (nextFor) {
    return NextResponse.json({ number: await nextNumberFor(nextFor) });
  }
  const invoices = await listInvoices();
  return NextResponse.json({ invoices });
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as InvoicePayload;
    if (!body?.type || !body?.issueDate) {
      return NextResponse.json({ error: "type et issueDate sont requis" }, { status: 400 });
    }
    const invoice = await createInvoice(body);
    return NextResponse.json({ invoice }, { status: 201 });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Création impossible" }, { status: 500 });
  }
}
