import { NextResponse } from "next/server";
import { deleteInvoice, getInvoice, updateInvoice, type InvoicePayload } from "@/lib/data";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(_request: Request, { params }: Ctx) {
  const { id } = await params;
  const invoice = await getInvoice(Number(id));
  if (!invoice) return NextResponse.json({ error: "Introuvable" }, { status: 404 });
  return NextResponse.json({ invoice });
}

export async function PUT(request: Request, { params }: Ctx) {
  const { id } = await params;
  try {
    const body = (await request.json()) as InvoicePayload;
    const invoice = await updateInvoice(Number(id), body);
    if (!invoice) return NextResponse.json({ error: "Introuvable" }, { status: 404 });
    return NextResponse.json({ invoice });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Mise à jour impossible" }, { status: 500 });
  }
}

export async function DELETE(_request: Request, { params }: Ctx) {
  const { id } = await params;
  await deleteInvoice(Number(id));
  return NextResponse.json({ ok: true });
}
