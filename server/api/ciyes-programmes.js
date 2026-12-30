import { ledgerLine } from "../ciyes-ledger.js";
import { notifyTeamApplicant } from "./send-registration-email.js";
import { createClient } from "@supabase/supabase-js";
import { forms, visible, valid, isTeamRole, recruitmentClosed } from "../../shared/programmes.js";
export function application({ kind, answers: a, id, lang }) {
  if (
    typeof kind !== "string" ||
    !Object.hasOwn(forms, kind) ||
    !a ||
    typeof a !== "object" ||
    typeof id !== "string" ||
    !/^[\da-f]{8}-[\da-f]{4}-4[\da-f]{3}-[89ab][\da-f]{3}-[\da-f]{12}$/i.test(
      id,
    )
  )
    return null;
  const data = { edition: 2027, language: lang === "fr" ? "fr" : "en" };
  for (const { fields } of forms[kind])
    for (const f of fields) {
      if (!visible(f.key, a)) continue;
      if (!valid(f, a[f.key])) return null;
      if (a[f.key]) data[f.key] = a[f.key];
    }
  const [first, ...rest] = a.name.trim().split(/\s+/);
  return {
    application_code: "CIYES27-" + kind + "-" + id,
    competition_slug: "ciyes-2027-" + kind,
    category: kind === "volunteers" ? "Volunteer" : data.role || data.sector,
    first_name: first,
    last_name: rest.join(" "),
    email: a.email.trim(),
    phone: a.phone,
    city: a.city,
    form_payload: data,
    payment_status: kind === "pitch" ? "pending" : "not_required",
  };
}
import {
  campayRequest,
  CAMPAY_PAYMENT_OPTIONS,
  completedProviderStatuses,
} from "./miss-panache-voting.js";
export function confirmed(tx, row) {
  return (
    completedProviderStatuses.has(tx.status) &&
    tx.currency === "XAF" &&
    [20000, 35000].includes(Number(row.payment_amount)) &&
    Number(tx.amount) === Number(row.payment_amount) &&
    (tx.external_reference || tx.externalReference) === "pitch-" + row.id
  );
}
export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  const send = (status, body = {}) => {
    res.statusCode = status;
    res.setHeader("Content-Type", "application/json");
    res.end(JSON.stringify(body));
  };
  const phase = process.env.CIYES_PITCH_PHASE || "early";
  const amount = phase === "early" ? 20000 : phase === "late" ? 35000 : 0;
  if (req.method === "GET") return send(200, { amount });
  if (req.method !== "POST") return send(405);
  try {
    const b =
      typeof req.body === "string" ? JSON.parse(req.body) : req.body || {};
    const db = createClient(
      process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL,
      process.env.SUPABASE_SERVICE_ROLE_KEY,
    );
    const table = () => db.from("competition_applications");
    if (b.action === "verify") {
      if (typeof b.id !== "string" || !/^[0-9a-f-]{36}$/i.test(b.id))
        return send(400);
      const { data: r, error } = await table()
        .select("id,payment_amount,payment_status,payment_reference")
        .eq("competition_slug", "ciyes-2027-pitch")
        .eq("application_code", "CIYES27-pitch-" + b.id)
        .single();
      if (error || !r.payment_reference) return send(404);
      if (r.payment_status === "paid") return send(200, { paid: true });
      const tx = await campayRequest(
        "/api/transaction/" + encodeURIComponent(r.payment_reference) + "/",
      );
      if (!confirmed(tx, r)) return send(200, { paid: false });
      const result = await table()
        .update({ payment_status: "paid", paid_at: new Date().toISOString() })
        .eq("id", r.id)
        .eq("payment_reference", r.payment_reference);
      return result.error ? send(503) : send(200, { paid: true });
    }
    if (isTeamRole(b.kind) && recruitmentClosed()) return send(410);
    const record = application(b);
    if (!record) return send(400);
    const pitch = b.kind === "pitch";
    if (pitch) {
      if (!amount || b.amount !== amount) return send(409, { amount });
      Object.assign(record, {
        payment_amount: amount,
        payment_platform: "CamPay",
      });
    }
    const { error, data } = await table().insert(record).select("id").single();
    if (error && error.code !== "23505") return send(503);
    if (!error && isTeamRole(b.kind)) {
      // A failed receipt must never cause an applicant to resubmit.
      try {
        if (!await notifyTeamApplicant(record)) console.warn("CIYES receipt not configured", data.id);
      } catch {
        console.error("CIYES receipt failed", data.id);
      }
    }
    if (!pitch) return send(200, { reference: record.application_code });
    if (error) {
      const { data: old } = await table()
        .select("form_payload,payment_status,payment_amount")
        .eq("application_code", record.application_code)
        .single();
      if (old?.payment_status === "paid") return send(200, { paid: true });
      if (old?.form_payload?.checkout && Number(old.payment_amount) === amount)
        return send(200, { link: old.form_payload.checkout });
      return send(409);
    }
    const url =
      "https://panache-foundation.org/cyes/pitch-competition?registration=" +
      b.id;
    const p = await campayRequest("/api/get_payment_link/", {
      method: "POST",
      body: JSON.stringify({
        amount: String(amount),
        currency: "XAF",
        description: ledgerLine(record.application_code.slice(0, 22), "CIYES 2027 Business Pitch / " + phase, amount, record.form_payload.business || "", record.phone),
        external_reference: "pitch-" + data.id,
        payment_options: CAMPAY_PAYMENT_OPTIONS,
        redirect_url: url,
        failure_redirect_url: url,
        email: record.email,
      }),
    });
    const link = p.link || p.payment_link || p.url,
      ref = p.reference || p.transId || p.transaction_id || p.transactionId;
    if (!ref || new URL(link).protocol !== "https:") return send(502);
    const result = await table()
      .update({
        payment_reference: ref,
        form_payload: { ...record.form_payload, checkout: link },
      })
      .eq("id", data.id);
    return result.error ? send(503) : send(200, { link });
  } catch {
    return send(503);
  }
}
