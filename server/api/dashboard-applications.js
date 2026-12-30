import { dashboardStatus } from "../dashboard-access.js";
import { createClient } from "@supabase/supabase-js";

const SUPABASE_URL = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;
const DASHBOARD_ACCESS_KEY = process.env.DASHBOARD_ACCESS_KEY;
const PANACHE_360_SETTINGS_ID = "vote-counts";

const parseRequestBody = (body) => {
  if (!body) {
    return {};
  }

  if (typeof body === "string") {
    try {
      return JSON.parse(body);
    } catch {
      return {};
    }
  }

  return body;
};

const createAdminClient = () =>
  createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });

const assertServerConfiguration = (res) => {
  if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY || !DASHBOARD_ACCESS_KEY) {
    res.status(500).json({
      message: "Dashboard server environment variables are incomplete.",
    });
    return false;
  }

  return true;
};

const assertAuthorized = (req, res) => {
  const status = dashboardStatus(req);
  if (status !== 200) {
    res.status(status).json({ message: status === 429 ? "Too many attempts. Try again in a minute." : "Invalid dashboard access code." });
    return false;
  }
  return true;
};

const forReview = (row) => {
  if (["ciyes-2027-pitch", "ciyes-2027-stands"].includes(row.competition_slug) && row.form_payload) delete row.form_payload.checkout;
  return row;
};

const sanitizeUpdatePayload = (updates) => {
  const nextUpdates = {};

  if (typeof updates.payment_status === "string") {
    nextUpdates.payment_status = updates.payment_status;
    nextUpdates.paid_at =
      updates.payment_status === "paid" ? new Date().toISOString() : null;
  }

  if ("payment_reference" in updates) {
    nextUpdates.payment_reference = updates.payment_reference || null;
  }

  if ("payment_amount" in updates) {
    nextUpdates.payment_amount =
      updates.payment_amount === null ||
      updates.payment_amount === undefined ||
      updates.payment_amount === ""
        ? null
        : Number(updates.payment_amount);
  }

  if (typeof updates.review_status === "string") {
    nextUpdates.review_status = updates.review_status;
  }

  if ("review_notes" in updates) {
    nextUpdates.review_notes = updates.review_notes || null;
  }

  nextUpdates.updated_at = new Date().toISOString();

  return nextUpdates;
};

const readPanache360Visibility = async (admin) => {
  const { data, error } = await admin
    .from("panache_360_public_settings")
    .select("vote_counts_visible, updated_at")
    .eq("id", PANACHE_360_SETTINGS_ID)
    .maybeSingle();

  if (error) {
    throw error;
  }

  return {
    visible: Boolean(data?.vote_counts_visible),
    updated_at: data?.updated_at || null,
  };
};

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");

  if (!assertServerConfiguration(res) || !assertAuthorized(req, res)) {
    return;
  }

  const admin = createAdminClient();

  if (req.method === "GET") {
    if (req.query?.resource === "panache-360-visibility") {
      try {
        const panache360Visibility = await readPanache360Visibility(admin);
        return res.status(200).json({ panache360Visibility });
      } catch (error) {
        console.error("Failed to fetch Panache 360 visibility", error);
        return res.status(500).json({
          message: "Could not load Panache 360 vote count visibility.",
        });
      }
    }

    const { data, error } = await admin
      .from("competition_applications")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Failed to fetch competition applications", error);
      return res.status(500).json({ message: "Could not load applications." });
    }

    return res.status(200).json({ applications: data.map(forReview) });
  }

  if (req.method === "PATCH") {
    const body = parseRequestBody(req.body);

    if (body.action === "setPanache360VoteCountVisibility") {
      if (typeof body.visible !== "boolean") {
        return res.status(400).json({ message: "A boolean visible value is required." });
      }

      const { data, error } = await admin
        .from("panache_360_public_settings")
        .upsert(
          {
            id: PANACHE_360_SETTINGS_ID,
            vote_counts_visible: body.visible,
            updated_at: new Date().toISOString(),
          },
          { onConflict: "id" }
        )
        .select("vote_counts_visible, updated_at")
        .single();

      if (error) {
        console.error("Failed to update Panache 360 visibility", error);
        return res.status(500).json({
          message: "Could not update Panache 360 vote count visibility.",
        });
      }

      return res.status(200).json({
        panache360Visibility: {
          visible: Boolean(data.vote_counts_visible),
          updated_at: data.updated_at,
        },
      });
    }

    const { id, updates } = body;

    if (!id || !updates || typeof updates !== "object") {
      return res.status(400).json({ message: "Invalid update payload." });
    }

    const safeUpdates = sanitizeUpdatePayload(updates);

    const query = admin.from("competition_applications").update(safeUpdates).eq("id", id);
    if (Object.keys(safeUpdates).some((key) => key.startsWith("payment_"))) {
      query.not("competition_slug", "like", "ciyes-2027-%");
    }
    const { data, error } = await query.select("*").single();

    if (error) {
      console.error("Failed to update competition application", error);
      return res.status(500).json({ message: "Could not update application." });
    }

    return res.status(200).json({ application: forReview(data) });
  }

  res.setHeader("Allow", "GET, PATCH");
  return res.status(405).json({ message: "Method not allowed." });
}
