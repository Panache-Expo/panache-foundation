import { ledgerLine } from "../ciyes-ledger.js";
import { createClient } from "@supabase/supabase-js";
import {
  campayRequest,
  CAMPAY_PAYMENT_OPTIONS,
  completedProviderStatuses,
} from "./miss-panache-voting.js";
import { tracks, fee } from "../../shared/agrihack.js";
const valid = (s, n) =>
  typeof s === "string" &&
  s.trim().length > 0 &&
  s.length <= n &&
  !/[\r\n]/.test(s);
export function validTeam(b) {
  return (
    valid(b.team, 100) &&
    valid(b.email, 254) &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(b.email) &&
    valid(b.phone, 24) &&
    /^\+?[\d ()-]+$/.test(b.phone) &&
    /^\d{8,15}$/.test(b.phone.replace(/\D/g, "")) &&
    tracks.some(([t]) => t === b.track) &&
    typeof b.idea === "string" &&
    b.idea.trim().length > 0 &&
    b.idea.length <= 1500 &&
    Array.isArray(b.members) &&
    [4, 5].includes(b.members.length) &&
    b.members.every((m) => valid(m, 90)) &&
    new Set(b.members.map((m) => m.trim().toLowerCase())).size ===
      b.members.length
  );
}
export function confirmed(tx, id) {
  return (
    completedProviderStatuses.has(tx.status) &&
    (tx.external_reference || tx.externalReference) === "agrihack-" + id &&
    Number(tx.amount) === fee &&
    tx.currency === "XAF"
  );
}
export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  const send = (code, data = {}) => {
    res.statusCode = code;
    res.setHeader("Content-Type", "application/json");
    res.end(JSON.stringify(data));
  };
  const env = process.env;
  if (
    !env.MISS_PANACHE_CAMPAY_APP_USERNAME ||
    !env.MISS_PANACHE_CAMPAY_APP_PASSWORD
  )
    return send(503);
  if (req.method === "GET") return send(200, { fee });
  if (req.method !== "POST") return send(405);
  try {
    const b =
      typeof req.body === "string" ? JSON.parse(req.body) : req.body || {};
    const { id, team, email, phone, members, track, idea } = b;
    if (
      typeof id !== "string" ||
      !/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/.test(
        id,
      )
    )
      return send(400);
    const db = createClient(
      env.SUPABASE_URL || env.VITE_SUPABASE_URL,
      env.SUPABASE_SERVICE_ROLE_KEY,
    );
    const table = () => db.from("agrihack_2027");
    if (b.action === "start") {
      if (!validTeam(b)) return send(400);
      const { error } = await table().insert({
        id,
        team,
        email,
        phone,
        members,
        track,
        idea,
      });
      if (error && error.code !== "23505") throw error;
      if (!error) {
        const url =
          "https://panache-foundation.org/cyes/hackathon?registration=" + id;
        const p = await campayRequest("/api/get_payment_link/", {
          method: "POST",
          body: JSON.stringify({
            amount: String(fee),
            currency: "XAF",
            description: ledgerLine("AGRI27-" + id.slice(0, 8), "AgriHack CIYES 2027 team of " + members.length, fee, team, phone),
            external_reference: "agrihack-" + id,
            payment_options: CAMPAY_PAYMENT_OPTIONS,
            redirect_url: url,
            failure_redirect_url: url,
            email,
          }),
        });
        const link = p.link || p.payment_link || p.url;
        const ref =
          p.reference || p.transId || p.transaction_id || p.transactionId;
        if (!ref || new URL(link).protocol !== "https:") return send(502);
        await table()
          .update({ campay_reference: ref, payment_link: link })
          .eq("id", id)
          .throwOnError();
        return send(200, { link });
      }
    } else if (b.action !== "verify") return send(400);
    const { data: r } = await table()
      .select("paid_at,campay_reference,payment_link")
      .eq("id", id)
      .maybeSingle()
      .throwOnError();
    if (!r) return send(404);
    if (r.paid_at) return send(200, { status: "paid" });
    if (!r.campay_reference) return send(409);
    const tx = await campayRequest(
      "/api/transaction/" + encodeURIComponent(r.campay_reference) + "/",
    );
    if (confirmed(tx, id)) {
      await table()
        .update({ paid_at: new Date().toISOString() })
        .eq("id", id)
        .is("paid_at", null)
        .throwOnError();
      return send(200, { status: "paid" });
    }
    return send(200, {
      status: ["FAILED", "CANCELLED"].includes(tx.status)
        ? "failed"
        : "pending",
      link: r.payment_link,
    });
  } catch {
    return send(502);
  }
}
