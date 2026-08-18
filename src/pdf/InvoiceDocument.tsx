/* eslint-disable jsx-a11y/alt-text */
import React from "react";
import { Document, Image, Page, Path, StyleSheet, Svg, Text, View } from "@react-pdf/renderer";
import {
  amountInWords,
  computeTotals,
  formatDateFr,
  formatMoney,
  invoiceReference,
  num,
  statementSentence,
  typeMeta,
} from "@/lib/invoice";

export type PdfInvoice = {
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

export type PdfCompany = {
  companyName: string;
  nif: string;
  stat: string;
  rcs: string;
  phone: string;
  email: string;
  address: string;
};

const NAVY = "#152747";

const styles = StyleSheet.create({
  page: { paddingBottom: 40, fontSize: 9.5, color: NAVY, fontFamily: "Helvetica" },
  headerWrap: { height: 130, position: "relative" },
  headerContent: {
    position: "absolute",
    top: 34,
    left: 0,
    right: 0,
    paddingHorizontal: 34,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  headerTitle: { color: "#FFFFFF", fontSize: 17, fontFamily: "Helvetica-Bold" },
  badge: {
    borderRadius: 12,
    paddingVertical: 7,
    paddingHorizontal: 18,
    color: "#FFFFFF",
    fontSize: 13,
    fontFamily: "Helvetica-Bold",
  },
  body: { paddingHorizontal: 34 },
  logo: { width: 78, height: 78, objectFit: "contain", alignSelf: "flex-end", marginTop: -18 },
  date: { fontFamily: "Helvetica-Bold", fontSize: 10, marginTop: 4 },
  partiesRow: { flexDirection: "row", justifyContent: "space-between", marginTop: 14 },
  partyCol: { width: "48%" },
  strong: { fontFamily: "Helvetica-Bold", fontSize: 10.5, marginBottom: 3 },
  line: { marginBottom: 1.5, fontSize: 9 },
  tableHead: {
    marginTop: 16,
    borderWidth: 1.4,
    borderColor: "#E30613",
    borderRadius: 8,
    paddingVertical: 9,
    paddingHorizontal: 12,
    flexDirection: "row",
  },
  th: { fontFamily: "Helvetica-Bold", fontSize: 10 },
  colDesc: { width: "58%" },
  colQty: { width: "12%", textAlign: "right" },
  colPu: { width: "15%", textAlign: "right" },
  colTot: { width: "15%", textAlign: "right" },
  itemRow: { flexDirection: "row", marginTop: 10, paddingHorizontal: 12 },
  itemText: { fontSize: 9.5, lineHeight: 1.5 },
  totalsBlock: { marginTop: 18, paddingHorizontal: 12 },
  totalsRow: { flexDirection: "row", justifyContent: "space-between", marginBottom: 2 },
  totalsLabel: { fontSize: 10, textTransform: "uppercase" },
  totalsValue: { fontSize: 10 },
  amountWords: { marginTop: 4, fontSize: 9, textAlign: "right", fontFamily: "Helvetica-Oblique" },
  statement: { marginTop: 16, textAlign: "center", fontSize: 9.5, lineHeight: 1.5 },
  conditions: { marginTop: 6, textAlign: "center", fontSize: 9.5, lineHeight: 1.5 },
  signature: { marginTop: 26, textAlign: "right", fontFamily: "Helvetica-Bold", fontSize: 10.5, paddingRight: 6 },
  footerNote: { position: "absolute", bottom: 18, left: 34, right: 34, textAlign: "center", fontSize: 7.5, color: "#8A93A6" },
});

function Wave({ color }: { color: string }) {
  return (
    <Svg viewBox="0 0 600 170" style={{ width: "100%", height: 170 }}>
      <Path
        d="M0,0 L600,0 L600,60 C470,60 430,132 300,132 C170,132 120,86 0,120 Z"
        fill="#BFBFBF"
      />
      <Path
        d="M0,0 L600,0 L600,42 C470,42 430,112 300,112 C170,112 120,66 0,100 Z"
        fill={color}
      />
    </Svg>
  );
}

export default function InvoiceDocument({
  invoice,
  company,
  logo,
}: {
  invoice: PdfInvoice;
  company: PdfCompany;
  logo?: string;
}) {
  const meta = typeMeta(invoice.type);
  const totals = computeTotals(invoice.type, invoice.items, {
    advanceAmount: invoice.advanceAmount,
    vatRate: invoice.vatRate,
    discount: invoice.discount,
  });
  const currency = invoice.currency || "AR";

  return (
    <Document title={`${invoiceReference(invoice.type, invoice.number)} - ${invoice.clientName}`}>
      <Page size="A4" style={styles.page}>
        <View style={styles.headerWrap} fixed={false}>
          <Wave color={meta.accent} />
          <View style={styles.headerContent}>
            <Text style={styles.headerTitle}>{invoice.title || meta.title}</Text>
            <Text style={[styles.badge, { backgroundColor: meta.accent }]}>
              {invoiceReference(invoice.type, invoice.number)}
            </Text>
          </View>
        </View>

        <View style={styles.body}>
          {logo ? <Image src={logo} style={styles.logo} /> : <View style={{ height: 20 }} />}
          <Text style={styles.date}>Le {formatDateFr(invoice.issueDate)}</Text>

          <View style={styles.partiesRow}>
            <View style={styles.partyCol}>
              <Text style={styles.strong}>{invoice.clientName || "Nom du client"}</Text>
              {invoice.clientPhone ? <Text style={styles.line}>{invoice.clientPhone}</Text> : null}
              {invoice.clientAddress ? <Text style={styles.line}>{invoice.clientAddress}</Text> : null}
            </View>
            <View style={styles.partyCol}>
              <Text style={styles.strong}>{company.companyName}</Text>
              {company.nif ? <Text style={styles.line}>NIF : {company.nif}</Text> : null}
              {company.stat ? <Text style={styles.line}>STAT : {company.stat}</Text> : null}
              {company.rcs ? <Text style={styles.line}>RCS : {company.rcs}</Text> : null}
              {company.phone ? <Text style={styles.line}>{company.phone}</Text> : null}
              {company.email ? <Text style={styles.line}>{company.email}</Text> : null}
              {company.address ? <Text style={styles.line}>{company.address}</Text> : null}
            </View>
          </View>

          <View style={[styles.tableHead, { borderColor: meta.accent }]}>
            <Text style={[styles.th, styles.colDesc]}>Description</Text>
            <Text style={[styles.th, styles.colQty]}>Quantité</Text>
            <Text style={[styles.th, styles.colPu]}>Prix unitaire</Text>
            <Text style={[styles.th, styles.colTot]}>{`Total en ${currency}`}</Text>
          </View>

          {invoice.items.map((item, index) => (
            <View style={styles.itemRow} key={index} wrap={false}>
              <View style={styles.colDesc}>
                <Text style={styles.itemText}>{item.description}</Text>
              </View>
              <Text style={[styles.itemText, styles.colQty]}>{formatMoney(num(item.quantity))}</Text>
              <Text style={[styles.itemText, styles.colPu]}>{formatMoney(num(item.unitPrice))}</Text>
              <Text style={[styles.itemText, styles.colTot]}>
                {formatMoney(num(item.quantity) * num(item.unitPrice))}
              </Text>
            </View>
          ))}

          <View style={styles.totalsBlock}>
            {totals.discount > 0 ? (
              <View style={styles.totalsRow}>
                <Text style={styles.totalsLabel}>Remise</Text>
                <Text style={styles.totalsValue}>- {formatMoney(totals.discount)}</Text>
              </View>
            ) : null}
            {totals.vat > 0 ? (
              <View style={styles.totalsRow}>
                <Text style={styles.totalsLabel}>TVA ({formatMoney(num(invoice.vatRate))} %)</Text>
                <Text style={styles.totalsValue}>{formatMoney(totals.vat)}</Text>
              </View>
            ) : null}
            <View style={styles.totalsRow}>
              <Text style={styles.totalsLabel}>Prix totaux</Text>
              <Text style={styles.totalsValue}>{formatMoney(totals.total)}</Text>
            </View>
            <Text style={styles.amountWords}>En lettres : {amountInWords(totals.due, currency)}</Text>
            {meta.showAdvance ? (
              <>
                <View style={styles.totalsRow}>
                  <Text style={styles.totalsLabel}>Avance reçu</Text>
                  <Text style={styles.totalsValue}>{formatMoney(totals.advance)}</Text>
                </View>
                <View style={styles.totalsRow}>
                  <Text style={styles.totalsLabel}>Restant</Text>
                  <Text style={styles.totalsValue}>{formatMoney(totals.remaining)}</Text>
                </View>
              </>
            ) : null}
          </View>

          <Text style={styles.statement}>
            {statementSentence(invoice.type, totals.due, currency)}
          </Text>

          {invoice.conditions
            ? invoice.conditions.split("\n").map((row, i) => (
                <Text style={styles.conditions} key={i}>
                  {row}
                </Text>
              ))
            : null}

          <Text style={styles.signature}>{invoice.signatory || "Le gérant"}</Text>
        </View>

        <Text style={styles.footerNote} fixed>
          {company.companyName} — {company.address} — {company.email}
        </Text>
      </Page>
    </Document>
  );
}
