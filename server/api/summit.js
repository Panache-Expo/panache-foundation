import { summit, summitLocation, tiers, dayOf } from "../../shared/summit.js";
import { supportNumber } from "../../shared/support.js";
import PDFDocument from "pdfkit";
import QRCode from "qrcode";
export function requireValid(ok, message, statusCode = 409) {
  if (!ok) throw Object.assign(new Error(message), { statusCode });
}
export function checked({ data, error }) {
  if (error) throw error;
  return data;
}
export async function manage(db, req, body) {
  requireValid(
    process.env.SUMMIT_MANAGER_KEY &&
      req.headers["x-dashboard-key"] === process.env.SUMMIT_MANAGER_KEY,
    "Manager access required",
    403,
  );
  const events = () => db.from("event_ticket_events");
  const fields = "id,event_date,day4,venue,phase,closed_tiers,updated_at";
  let event = checked(
    await events().select(fields).eq("slug", summit).single(),
  );
  if (body.settings) {
    const { event_date, day4, venue, phase, closed_tiers, updated_at } =
      body.settings;
    requireValid(
      ["upcoming", "early", "late", "closed"].includes(phase) &&
        Array.isArray(closed_tiers) &&
        closed_tiers.every((t) => tiers.includes(t)) &&
        typeof venue === "string",
      "Invalid settings",
    );
    if (event_date || day4)
      requireValid(
        /^2027-\d\d-\d\d$/.test(event_date) &&
          /^2027-\d\d-\d\d$/.test(day4) &&
          day4 > event_date &&
          venue.trim(),
        "Enter both 2027 dates in order and confirm the venue",
      );
    event = checked(
      await events()
        .update({
          event_date: event_date || null,
          day4: day4 || null,
          venue: venue.trim(),
          phase,
          closed_tiers,
          event_date_label: event_date
            ? event_date + " / " + day4
            : "To be confirmed",
          updated_at: new Date().toISOString(),
        })
        .eq("id", event.id)
        .eq("updated_at", updated_at)
        .select(fields)
        .maybeSingle(),
    );
    requireValid(event, "Settings changed. Reload first.");
  }
  return { event, counts: checked(await db.rpc("summit_totals")) };
}
export async function staff(db, ticket, entry) {
  const day = dayOf(ticket.event);
  if (entry) {
    requireValid(day, "Outside Summit dates");
    const { error } = await db.from("event_ticket_checkins").insert({
      ...entry,
      event_id: ticket.event_id,
      ticket_id: ticket.id,
      checked_in_count: 1,
      summit_day: day,
    });
    if (error?.code === "23505") requireValid(false, "Already admitted today");
    if (error) throw error;
  }
  const days = checked(
    await db
      .from("event_ticket_checkins")
      .select("summit_day")
      .eq("ticket_id", ticket.id),
  ).map((r) => r.summit_day);
  return {
    day,
    days,
    remaining_count: day && !days.includes(day) ? 1 : 0,
    checked_in_count: days.length,
  };
}
export async function documentFor(
  { ticket, event, order, ticketPackage },
  url,
) {
  const fr = order.provider_payload.lang === "fr",
    vip = ticketPackage.slug === "vip";
  const invite = vip
    ? "https://chat.whatsapp.com/CiCZsUH6L4n5LRhgM6y1jz?s=cl&p=a&iam=2"
    : "https://chat.whatsapp.com/BcvelS51XSZ623PLrb1Ov0?s=cl&p=a&iam=2";
  const title = fr ? (vip ? "Pass VIP" : "Pass standard") : ticketPackage.name;
  const lines = [
    event.title,
    title,
    ticket.buyer_name,
    ticket.ticket_code,
    event.venue || summitLocation[fr ? "fr" : "en"] +
      (fr ? " · Lieu à confirmer" : " · Venue to be confirmed"),
    (fr ? "Jour 3 · Ateliers" : "Day 3 · Workshops") +
      "   " +
      (event.event_date || (fr ? "Date à confirmer" : "Date to be confirmed")),
    (fr ? "Jour 4 · Sommet" : "Day 4 · Summit") +
      "   " +
      (event.day4 || (fr ? "Date à confirmer" : "Date to be confirmed")),
    order.amount_xaf + " FCFA",
    fr
      ? "Présentez ce code une fois par jour."
      : "Show this code once each day.",
    fr
      ? "Rejoindre le groupe WhatsApp. Votre visuel suivra."
      : "Join your WhatsApp group. Your flyer will follow.",
    `WhatsApp ${supportNumber}`,
  ];
  const qr = await QRCode.toBuffer(url, { width: 480 });
  const doc = new PDFDocument({ size: [420, 740], margin: 28 });
  const chunks = [];
  const pdf = new Promise((resolve, reject) => {
    doc.on("data", (c) => chunks.push(c));
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);
  });
  doc.rect(0, 0, 420, 110).fill(vip ? "#392b10" : "#105230");
  lines.forEach((line, i) => {
    if (i === 2) doc.y = 132;
    if (i === 8) {
      doc.image(qr, 110, doc.y, { width: 200 });
      doc.y += 208;
    }
    doc
      .fillColor(i < 2 ? "white" : "#171411")
      .font(i < 3 ? "Helvetica-Bold" : "Helvetica")
      .fontSize(i < 2 ? 23 : i < 4 ? 17 : 13)
      .text(line, { align: "center", ...(i === 9 ? { link: invite, underline: true } : {}) })
      .moveDown(0.5);
  });
  doc.end();
  lines[9] += " " + invite;
  return { pdf: await pdf, lines };
}
