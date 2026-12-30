import { createClient } from "@supabase/supabase-js";
import { CIYES_PRO_PLANS, testerReceipt } from "../../shared/ciyes-pro.js";
import { normalizeWhatsAppNumber } from "./ciyes-waitlist.js";
import { campayRequest } from "./panache-dor-voting.js";

const uuid =
  /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/;

export function buildTesterOrder(id, member, business, plan, fr) {
  const name = business
    .replace(/[^\p{L}\p{N} &'’-]/gu, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 24);
  const product = fr ? "CIYES Pro testeur" : "CIYES Pro tester";
  const term = fr
    ? plan.months + " mois dès lancement"
    : plan.months + " months from launch";
  const description = [
    testerReceipt(id),
    product,
    term,
    plan.priceXaf + " XAF",
    name,
    "WA ****" + member.whatsapp_phone.slice(-4),
  ].join(" | ");
  return {
    id,
    waitlist_id: member.id,
    business_name: business,
    months: plan.months,
    amount_xaf: plan.priceXaf,
    description,
    external_reference: `CIYES-PRO-${plan.months}M-${id}`,
  };
}

export function paymentStatus(order, tx) {
  const status = String(tx.status).toUpperCase();
  if (
    (tx.external_reference || tx.externalReference) !==
      order.external_reference ||
    Number(tx.amount) !== order.amount_xaf ||
    tx.currency !== "XAF" ||
    (tx.reference && tx.reference !== order.campay_reference)
  )
    return "review";
  if (["SUCCESS", "SUCCESSFUL", "COMPLETED"].includes(status)) return "paid";
  return ["FAILED", "CANCELLED", "CANCELED"].includes(status)
    ? "failed"
    : "pending";
}

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  const send = (code, payload = {}) => {
    res.statusCode = code;
    res.setHeader("Content-Type", "application/json");
    res.end(JSON.stringify(payload));
  };
  if (req.method !== "POST") return send(405);
  const env = process.env;
  // Never route a tester payment to the generic voting fallback.
  if (
    !env.PANACHE_DOR_CAMPAY_APP_USERNAME?.trim() ||
    !env.PANACHE_DOR_CAMPAY_APP_PASSWORD?.trim() ||
    !env.SUPABASE_SERVICE_ROLE_KEY
  )
    return send(503);
  try {
    const b =
      typeof req.body === "string" ? JSON.parse(req.body) : req.body || {};
    const { id, action } = b;
    if (
      typeof id !== "string" ||
      !uuid.test(id) ||
      !["start", "verify"].includes(action)
    )
      return send(400);
    const db = createClient(
      env.SUPABASE_URL || env.VITE_SUPABASE_URL,
      env.SUPABASE_SERVICE_ROLE_KEY,
    );
    const orders = () => db.from("ciyes_tester_orders");
    const read = async () =>
      (await orders().select("*").eq("id", id).maybeSingle().throwOnError())
        .data;
    let order = await read();
    if (action === "start") {
      const phone =
        typeof b.phone === "string" && normalizeWhatsAppNumber(b.phone);
      const business = typeof b.business === "string" && b.business.trim();
      const plan = CIYES_PRO_PLANS.find((p) => p.months === b.months);
      if (
        !phone ||
        !plan ||
        !business ||
        business.length < 2 ||
        business.length > 60 ||
        !/[\p{L}\p{N}]/u.test(business) ||
        /[\r\n]/.test(business)
      )
        return send(400);
      const { data: member } = await db
        .from("ciyes_waitlist")
        .select("id,role,whatsapp_phone")
        .eq("whatsapp_phone", phone)
        .maybeSingle()
        .throwOnError();
      if (member?.role !== "entrepreneur") return send(403);
      if (
        order &&
        (order.waitlist_id !== member.id ||
          order.months !== plan.months ||
          order.business_name !== business)
      )
        return send(409);
      if (!order) {
        const fr = b.lang === "fr";
        order = buildTesterOrder(id, member, business, plan, fr);
        const { error } = await orders().insert(order);
        if (error?.code === "23505") return send(409);
        if (error) throw error;
        const url =
          "https://panache-foundation.org/waitlist?tester=" +
          id +
          "&lang=" +
          (fr ? "fr" : "en");
        let result;
        try {
          result = await campayRequest("/api/get_payment_link/", {
            method: "POST",
            body: JSON.stringify({
              amount: String(order.amount_xaf),
              currency: "XAF",
              description: order.description,
              payment_options: "MOMO",
              external_reference: order.external_reference,
              redirect_url: url,
              failure_redirect_url: url,
            }),
          });
          const link = new URL(
            result.link || result.payment_link || result.url,
          );
          const reference =
            result.reference || result.transId || result.transaction_id;
          if (
            !reference ||
            link.protocol !== "https:" ||
            !/(^|\.)campay\.(net|com)$/.test(link.hostname)
          )
            throw Error();
          await orders()
            .update({ campay_reference: reference, payment_link: link.href })
            .eq("id", id)
            .throwOnError();
          return send(200, { link: link.href });
        } catch {
          // A link is never returned to the customer before its reference is saved.
          await orders()
            .update({ status: "failed" })
            .eq("id", id)
            .is("campay_reference", null)
            .throwOnError();
          return send(502, { status: "failed" });
        }
      }
    }
    if (!order) return send(404);
    const summary = {
      months: order.months,
      amount: order.amount_xaf,
      reference: testerReceipt(id),
    };
    if (order.status !== "pending")
      return send(200, { ...summary, status: order.status });
    if (!order.campay_reference)
      return send(200, { ...summary, status: "pending" });
    let tx;
    try {
      tx = await campayRequest(
        "/api/transaction/" + encodeURIComponent(order.campay_reference) + "/",
      );
    } catch (error) {
      if (error.statusCode !== 404) throw error;
      // CamPay may not have a transaction until the customer opens the checkout.
      return send(200, {
        ...summary,
        status: "pending",
        link: order.payment_link,
      });
    }
    const status = paymentStatus(order, tx);
    if (status === "paid" || status === "failed") {
      await orders()
        .update({
          status,
          paid_at: status === "paid" ? new Date().toISOString() : null,
        })
        .eq("id", id)
        .eq("status", "pending")
        .throwOnError();
      order = await read();
      return send(200, { ...summary, status: order.status });
    }
    return send(200, {
      ...summary,
      status,
      link: status === "pending" ? order.payment_link : undefined,
    });
  } catch {
    return send(502);
  }
}
