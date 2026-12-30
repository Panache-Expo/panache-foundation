import { createClient } from "@supabase/supabase-js";
import {
  campayRequest,
  CAMPAY_PAYMENT_OPTIONS,
  completedProviderStatuses,
} from "./miss-panache-voting.js";
import { notifyStandPayment } from "./send-registration-email.js";
import { ledgerLine } from "../ciyes-ledger.js";
import { normalizeWhatsAppNumber } from "./ciyes-waitlist.js";

const slug = "ciyes-2027-stands";
const uuid =
  /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/;
export const standFee = (now = Date.now()) =>
  now < Date.parse("2027-03-02T00:00:00+01:00") ? 50000 : 75000;

export function standOrder(b, amount) {
  const fields = [b.business, b.name, b.exhibit, b.phone, b.email];
  if (
    !fields.every(
      (v) => typeof v === "string" && v.trim() && !/[\r\n]/.test(v),
    ) ||
    b.phone.length > 32 ||
    b.business.length > 100 ||
    b.name.length > 90 ||
    b.exhibit.length > 180 ||
    b.email.length > 254 ||
    !/^[^@\s,;<>]+@[^@\s,;<>]+\.[^@\s,;<>]+$/.test(b.email)
  )
    return null;
  const phone = normalizeWhatsAppNumber(b.phone);
  if (!phone) return null;
  const [first, ...last] = b.name.trim().split(/\s+/);
  const id = crypto.randomUUID();
  const receipt =
    "STAND27-" + id.replaceAll("-", "").slice(0, 12).toUpperCase();
  const rate = amount === 50000 ? "Early bird" : "Late bird";
  return {
    id,
    competition_slug: slug,
    application_code: "CIYES27-stands-" + b.id,
    first_name: first,
    last_name: last.join(" "),
    phone,
    email: b.email.trim(),
    category: rate,
    payment_status: "pending",
    payment_platform: "CamPay",
    payment_amount: amount,
    form_payload: {
      business_name: b.business.trim(),
      exhibit: b.exhibit.trim(),
      language: b.lang === "fr" ? "fr" : "en",
      receipt,
      external_reference: "ciyes-stand-" + id,
      description: ledgerLine(
        receipt,
        "CIYES 2027 Exhibition stand x1 Douala / " + rate,
        amount,
        b.business,
        phone,
      ),
    },
  };
}

export function standStatus(row, tx) {
  const amount = Number(row.payment_amount);
  if (
    ![50000, 75000].includes(amount) ||
    Number(tx.amount) !== amount ||
    tx.currency !== "XAF" ||
    (tx.external_reference || tx.externalReference) !==
      "ciyes-stand-" + row.id ||
    (tx.reference && tx.reference !== row.payment_reference)
  )
    return "review";
  if (completedProviderStatuses.has(tx.status)) return "paid";
  return ["FAILED", "CANCELLED", "CANCELED"].includes(tx.status)
    ? "payment_failed"
    : "pending";
}

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  const send = (code, body = {}) => {
    res.statusCode = code;
    res.setHeader("Content-Type", "application/json");
    res.end(JSON.stringify(body));
  };
  const env = process.env;
  // AgriHack uses the dedicated Miss Panache account. Never fall back to global credentials.
  if (
    !env.MISS_PANACHE_CAMPAY_APP_USERNAME?.trim() ||
    !env.MISS_PANACHE_CAMPAY_APP_PASSWORD?.trim() ||
    !env.SUPABASE_SERVICE_ROLE_KEY ||
    !(env.SUPABASE_URL || env.VITE_SUPABASE_URL)
  )
    return send(503);
  const amount = standFee();
  if (req.method === "GET") return send(200, { amount });
  if (req.method !== "POST") return send(405);
  try {
    const b = typeof req.body === "string" ? JSON.parse(req.body) : req.body;
    if (
      typeof b?.id !== "string" ||
      !uuid.test(b.id) ||
      !["start", "verify"].includes(b.action)
    )
      return send(400);
    const db = createClient(
      env.SUPABASE_URL || env.VITE_SUPABASE_URL,
      env.SUPABASE_SERVICE_ROLE_KEY,
    );
    const orders = () => db.from("competition_applications");
    if (b.action === "start") {
      if (b.amount !== amount) return send(409, { amount });
      const row = standOrder(b, amount);
      if (!row) return send(400);
      const { error } = await orders().insert(row);
      if (error && error.code !== "23505") throw error;
      if (!error) {
        const payload = row.form_payload;
        const url =
          "https://panache-foundation.org/cyes/exhibition-stands?registration=" +
          b.id +
          "&lang=" +
          payload.language +
          "#reserve";
        try {
          const p = await campayRequest("/api/get_payment_link/", {
            method: "POST",
            body: JSON.stringify({
              amount: String(amount),
              currency: "XAF",
              description: payload.description,
              external_reference: payload.external_reference,
              payment_options: CAMPAY_PAYMENT_OPTIONS,
              redirect_url: url,
              failure_redirect_url: url,
              email: row.email,
            }),
          });
          const link = new URL(p.link || p.payment_link || p.url);
          const ref =
            p.reference || p.transId || p.transaction_id || p.transactionId;
          if (
            !ref ||
            link.protocol !== "https:" ||
            !/(^|\.)campay\.(net|com)$/.test(link.hostname)
          )
            throw Error();
          await orders()
            .update({
              payment_reference: ref,
              form_payload: { ...payload, checkout: link.href },
            })
            .eq("id", row.id)
            .select("id")
            .single()
            .throwOnError();
          return send(200, { link: link.href });
        } catch {
          // The checkout was never exposed. Do not create another link on ambiguous retries.
          await orders()
            .update({ payment_status: "payment_failed" })
            .eq("id", row.id)
            .is("payment_reference", null)
            .throwOnError();
          return send(502, { status: "payment_failed" });
        }
      }
    }
    const { data: row } = await orders()
      .select(
        "id,email,form_payload,payment_status,payment_amount,payment_reference",
      )
      .eq("competition_slug", slug)
      .eq("application_code", "CIYES27-stands-" + b.id)
      .maybeSingle()
      .throwOnError();
    if (!row) return send(404);
    const summary = {
      amount: Number(row.payment_amount),
      receipt: row.form_payload.receipt,
    };
    if (row.payment_status !== "pending")
      return send(200, { ...summary, status: row.payment_status });
    if (!row.payment_reference)
      return send(200, { ...summary, status: "pending" });
    let tx;
    try {
      tx = await campayRequest(
        "/api/transaction/" + encodeURIComponent(row.payment_reference) + "/",
      );
    } catch (err) {
      if (err.statusCode !== 404) throw err;
      return send(200, {
        ...summary,
        status: "pending",
        link: row.form_payload.checkout,
      });
    }
    const status = standStatus(row, tx);
    if (status === "paid" || status === "payment_failed") {
      const { data: updated } = await orders()
        .update({
          payment_status: status,
          paid_at: status === "paid" ? new Date().toISOString() : null,
        })
        .eq("id", row.id)
        .eq("payment_status", "pending")
        .eq("payment_reference", row.payment_reference)
        .select("id")
        .maybeSingle()
        .throwOnError();
      if (updated && status === "paid") {
        try {
          await notifyStandPayment(row);
        } catch {
          console.error("Stand receipt failed", summary.receipt);
        }
      }
    }
    return send(200, { ...summary, status });
  } catch {
    return send(503);
  }
}
