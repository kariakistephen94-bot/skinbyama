import "server-only";
import { readFile } from "fs/promises";
import path from "path";
import fontkit from "@pdf-lib/fontkit";
import { PDFDocument, rgb, type PDFFont } from "pdf-lib";
import { brand } from "./catalog";
import { naira } from "./format";
import { siteUrl } from "./hosts";
import type { Order } from "./orders";

const asset = (...p: string[]) => readFile(path.join(process.cwd(), ...p));
const INK = rgb(0.14, 0.09, 0.04);
const MUTED = rgb(0.45, 0.35, 0.25);
const RULE = rgb(0.88, 0.82, 0.74);
const [W, H, M] = [595, 842, 56]; // A4, points

const clean = (s: string) => s.normalize("NFC").replace(/\s+/g, " ").replace(/[\p{C}\p{Extended_Pictographic}]/gu, "").trim();

function wrap(text: string, font: PDFFont, size: number, width: number) {
  const lines: string[] = [];
  let line = "";
  for (let word of clean(text).split(" ")) {
    const next = line ? `${line} ${word}` : word;
    if (font.widthOfTextAtSize(next, size) <= width) {
      line = next;
      continue;
    }
    if (line) lines.push(line);
    // A single word wider than the column is cut.
    while (font.widthOfTextAtSize(word, size) > width) {
      let n = word.length - 1;
      while (n > 1 && font.widthOfTextAtSize(word.slice(0, n), size) > width) n--;
      lines.push(word.slice(0, n));
      word = word.slice(n);
    }
    line = word;
  }
  if (line) lines.push(line);
  return lines.length ? lines : [""];
}

/** A one-page A4 receipt (more pages when the order is long) for a paid order. */
export async function receiptPdf(o: Order) {
  const [regular, semibold, logo] = await Promise.all([
    asset("lib", "receipt-fonts", "NotoSans-Regular.ttf"),
    asset("lib", "receipt-fonts", "NotoSans-SemiBold.ttf"),
    asset("public", "brand", "logo-ink.png"),
  ]);
  const pdf = await PDFDocument.create();
  pdf.registerFontkit(fontkit);
  // Whole fonts: trimming them to the letters used ({ subset: true }) drops letters from these files.
  const font = await pdf.embedFont(regular);
  const bold = await pdf.embedFont(semibold);
  const mark = await pdf.embedPng(logo);
  pdf.setTitle(`Receipt ${o.ref}`);
  pdf.setAuthor(brand.name);

  let page = pdf.addPage([W, H]);
  let y = H - M;
  const room = (needed: number) => {
    if (y - needed > M) return;
    page = pdf.addPage([W, H]);
    y = H - M;
  };
  const text = (s: string, x: number, { size = 10, f = font, color = INK, right = false } = {}) => {
    const t = clean(s);
    page.drawText(t, { x: right ? x - f.widthOfTextAtSize(t, size) : x, y, size, font: f, color });
  };
  const rule = () => page.drawLine({ start: { x: M, y }, end: { x: W - M, y }, thickness: 0.75, color: RULE });

  const logoW = 110;
  const logoH = (mark.height / mark.width) * logoW;
  page.drawImage(mark, { x: M, y: y - logoH, width: logoW, height: logoH });
  y -= 24;
  text("Receipt", W - M, { size: 22, f: bold, right: true });
  y -= logoH + 12;

  const c = o.customer;
  const date = (iso: string) => new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "Africa/Lagos" });
  const method = o.payment?.method && o.payment.method !== "Marked paid" ? o.payment.method : "";
  const facts: [string, string][] = [
    ["Order", o.ref],
    ["Order date", date(o.createdAt)],
    ["Paid", o.payment?.paidAt ? date(o.payment.paidAt) : "Yes"],
    ...(method ? ([["Paid by", method]] as [string, string][]) : []),
    ["Customer", `${c.firstName} ${c.lastName}`],
    ["Email", c.email],
    ["Delivered to", `${c.address}, ${c.city}, ${c.state}`],
  ];
  for (const [label, value] of facts) {
    text(label, M, { color: MUTED });
    for (const line of wrap(value, font, 10, W - 2 * M - 100)) {
      text(line, M + 100);
      y -= 16;
    }
  }

  y -= 14;
  text("Item", M, { size: 9, color: MUTED });
  text("Qty", 380, { size: 9, color: MUTED, right: true });
  text("Price", 460, { size: 9, color: MUTED, right: true });
  text("Amount", W - M, { size: 9, color: MUTED, right: true });
  y -= 8;
  rule();
  y -= 18;
  for (const l of o.lines) {
    const name = wrap(`${l.name} (${l.variant})`, font, 10, 280);
    room(name.length * 15 + 12);
    text(String(l.quantity), 380, { right: true });
    text(naira(l.unitPrice), 460, { right: true });
    text(naira(l.total), W - M, { right: true });
    for (const line of name) {
      text(line, M);
      y -= 15;
    }
    y -= 5;
  }
  room(110);
  rule();
  y -= 20;
  for (const [label, value] of [["Subtotal", naira(o.subtotal)], ["Delivery", o.shipping ? naira(o.shipping) : "Free"]]) {
    text(label, 380, { color: MUTED, right: true });
    text(value, W - M, { right: true });
    y -= 17;
  }
  y -= 3;
  text("Total paid", 380, { size: 12, f: bold, right: true });
  text(naira(o.total), W - M, { size: 12, f: bold, right: true });
  y -= 44;
  text([brand.name, brand.email, brand.phone, siteUrl.replace(/^https?:\/\//, "")].filter(Boolean).join("  ·  "), M, { size: 9, color: MUTED });
  return pdf.save();
}
