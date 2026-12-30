import test from "node:test";
import assert from "node:assert/strict";
import { available, dayOf } from "../shared/summit.js";
import { staff, documentFor, manage } from "../server/api/summit.js";
const event = {
  title: "CIYES Summit 2027",
  venue: "Test venue",
  event_date: "2027-01-01",
  day4: "2027-01-02",
  phase: "early",
};
test("pending dates allow early registration but no admission", () => {
  const pending = { phase: "early", event_date: null, day4: null, venue: "" };
  assert.equal(available(pending, "regular"), 10000);
  assert.equal(available(pending, "vip"), 25000);
  assert.equal(dayOf(pending), null);
  assert.equal(available({ ...pending, phase: "closed" }, "vip"), 0);
});
test("rates, missing venue, closure", () => {
  for (const [phase, r, v] of [
    ["early", 10000, 25000],
    ["late", 25000, 45000],
    ["closed", 0, 0],
    ["upcoming", 0, 0],
  ]) {
    assert.equal(available({ ...event, phase }, "regular"), r);
    assert.equal(available({ ...event, phase }, "vip"), v);
  }
  assert.equal(available({ ...event, closed_tiers: ["vip"] }, "vip"), 0);
  assert.equal(available({ ...event, venue: "" }, "regular"), 0);
});
test("Cameroon midnight and duplicate scans", async (t) => {
  const days = [];
  const db = {
    from: () => ({
      insert: async (row) =>
        days.includes(row.summit_day)
          ? { error: { code: "23505" } }
          : days.push(row.summit_day),
      select: () => ({
        eq: () => ({ data: days.map((summit_day) => ({ summit_day })) }),
      }),
    }),
  };
  t.mock.timers.enable({
    apis: ["Date"],
    now: Date.parse("2026-12-31T23:05Z"),
  });
  for (const d of [3, 4]) {
    assert.equal(dayOf(event), d);
    await staff(db, { event }, {});
    await assert.rejects(staff(db, { event }, {}), /Already admitted/);
    t.mock.timers.tick(86400000);
  }
  await assert.rejects(staff(db, { event }, {}), /Outside/);
});
test("manager requires authentication", () =>
  assert.rejects(manage(null, { headers: {} }, {}), /Manager/));
test("English and French QR PDFs", async () => {
  for (const lang of ["en", "fr"])
    for (const slug of ["vip", "regular"]) {
      const { pdf, lines } = await documentFor(
        {
          event,
          ticket: { buyer_name: "Test Person", ticket_code: "TEST" },
          ticketPackage: { slug, name: slug + " Delegate Pass" },
          order: { provider_payload: { lang }, amount_xaf: 25000 },
        },
        "https://example.org/test",
      );
      assert.equal(pdf.slice(0, 4).toString(), "%PDF");
      assert.match(lines[5], lang === "fr" ? /Ateliers/ : /Workshops/);
      assert.ok(lines[9].includes(slug === "vip" ? "CiCZsUH6" : "BcvelS51"));
    }
});
