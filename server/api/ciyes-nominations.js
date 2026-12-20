import { createClient } from "@supabase/supabase-js";
import { createHash } from "node:crypto";
import {
  invalid,
  fields,
  validFiles,
  types,
  declarations,
} from "../../shared/nominations.js";
import { notifyNomination } from "./send-registration-email.js";
function check({ data, error }) {
  if (error) throw error;
  return data;
}
export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  const send = (status, data = {}) => res.status(status).json(data);
  try {
    const b = req.body || {};
    const staff = ["list", "file", "review", "toggle"].includes(b.action);
    if (
      staff &&
      (!process.env.DASHBOARD_ACCESS_KEY ||
        req.headers["x-dashboard-key"] !== process.env.DASHBOARD_ACCESS_KEY)
    )
      return send(401);
    if (!["POST", "GET"].includes(req.method)) return send(405);
    const db = createClient(
      process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL,
      process.env.SUPABASE_SERVICE_ROLE_KEY,
      { auth: { persistSession: false } },
    );
    const table = () => db.from("ciyes_nominations");
    const settings = () => db.from("ciyes_nomination_settings");
    const bucket = db.storage.from("ciyes-evidence");
    const { accepting } = check(
      await settings().select("accepting").eq("edition", 2027).single(),
    );
    if (req.method === "GET") return send(200, { accepting });
    if (staff) {
      if (b.action === "toggle" && typeof b.accepting === "boolean")
        return send(
          200,
          check(
            await settings()
              .update({ accepting: b.accepting })
              .eq("edition", 2027)
              .select()
              .single(),
          ),
        );
      const submitted = (q) =>
        q.eq("edition", 2027).not("submitted_at", "is", null);
      if (b.action === "list") {
        const offset =
          Number.isSafeInteger(b.offset) && b.offset >= 0 ? b.offset : 0;
        return send(200, {
          accepting,
          rows: check(
            await submitted(
              table().select(
                "id,answers,files,submitted_at,review_status,notes",
              ),
            )
              .order("submitted_at", { ascending: false })
              .range(offset, offset + 99),
          ),
        });
      }
      if (
        b.action === "review" &&
        typeof b.notes === "string" &&
        b.notes.length <= 5000 &&
        ["submitted", "contacted", "shortlisted", "rejected"].includes(b.status)
      ) {
        check(
          await submitted(
            table().update({ review_status: b.status, notes: b.notes }),
          )
            .eq("id", b.id)
            .select("id")
            .single(),
        );
        return send(200);
      }
      if (b.action === "file" && Number.isInteger(b.index)) {
        const row = check(
          await submitted(table().select("files")).eq("id", b.id).single(),
        );
        if (!row.files[b.index]) return send(404);
        return send(
          200,
          check(
            await bucket.createSignedUrl(b.id + "/" + b.index, 120, {
              download: true,
            }),
          ),
        );
      }
      return send(400);
    }
    if (!accepting) return send(409);
    if (b.action === "start") {
      const a = b.answers;
      if (!a || invalid(a) || !validFiles(a.path, b.files)) return send(400);
      const hash = createHash("sha256")
        .update(String(req.headers["x-real-ip"] || req.socket?.remoteAddress))
        .digest("hex");
      const limit = await table()
        .select("id", { count: "exact", head: true })
        .eq("source_hash", hash)
        .gt("created_at", new Date(Date.now() - 3600000).toISOString());
      check(limit);
      if (limit.count >= 30) return send(429);
      const answers = {
        path: a.path,
        lang: a.lang,
        ...Object.fromEntries(fields(a).map((k) => [k, a[k].trim()])),
        declaration:
          declarations[Number(a.path === "other")][Number(a.lang === "fr")],
      };
      const { id } = check(
        await table()
          .insert({ edition: 2027, answers, files: b.files, source_hash: hash })
          .select("id")
          .single(),
      );
      const uploads = await Promise.all(
        b.files.map(
          async (_, i) =>
            check(await bucket.createSignedUploadUrl(id + "/" + i)).signedUrl,
        ),
      );
      return send(200, { id, uploads });
    }
    if (b.action === "finish" && typeof b.id === "string") {
      const row = check(
        await table()
          .select("id,files,answers,submitted_at")
          .eq("edition", 2027)
          .eq("id", b.id)
          .maybeSingle(),
      );
      if (!row) return send(404);
      if (row.submitted_at) return send(200, { id: row.id });
      for (const [i, type] of row.files.entries()) {
        const blob = check(await bucket.download(row.id + "/" + i));
        const bytes = Buffer.from(await blob.slice(0, 12).arrayBuffer());
        const magic = ["255044462d", "ffd8ff", "89504e470d0a1a0a", "52494646"][
          types.indexOf(type)
        ];
        if (
          blob.type !== type ||
          !bytes.toString("hex").startsWith(magic) ||
          (type === "image/webp" && bytes.toString("ascii", 8) !== "WEBP")
        )
          return send(400);
      }
      const saved = check(
        await table()
          .update({ submitted_at: new Date().toISOString() })
          .eq("id", row.id)
          .is("submitted_at", null)
          .select("id")
          .maybeSingle(),
      );
      if (!saved) return send(200, { id: row.id });
      const emailed = await notifyNomination(row.id, row.answers).catch(
        () => false,
      );
      return send(200, { id: row.id, emailed });
    }
    return send(400);
  } catch (e) {
    if (e.code === "P2027") return send(409);
    console.error("Nomination request failed", e.code || e.name);
    return send(500);
  }
}
