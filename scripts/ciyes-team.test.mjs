import test from "node:test";
import assert from "node:assert/strict";
import nodemailer from "nodemailer";
import { application } from "../server/api/ciyes-programmes.js";
import { recruitmentClosed } from "../shared/programmes.js";
import { dashboardStatus } from "../server/dashboard-access.js";
import { mailConfig } from "../server/mail-config.js";

const volunteer = (changes = {}) =>
  application({
    id: crypto.randomUUID(),
    kind: "volunteers",
    lang: "fr",
    answers: {
      name: "Example Applicant",
      city: "Douala",
      email: "demo@example.com",
      phone: "+237600000000",
      adult: true,
      languages: ["French"],
      skills: ["Logistics, protocol and hospitality"],
      smartphone: "No",
      funding: "No",
      volunteerExperience: "First time",
      commit: true,
      consent: true,
      ...changes,
    },
  });

test("Volunteers have a separate unpaid application with mandatory eligibility and commitments", () => {
  const record = volunteer({ payment_status: "paid", otherSkill: "stale" });
  assert.equal(record.competition_slug, "ciyes-2027-volunteers");
  assert.equal(record.payment_status, "not_required");
  assert.equal(record.form_payload.otherSkill, undefined);
  assert.ok(volunteer({ volunteerExperience: "word ".repeat(100) }));
  assert.ok(volunteer({ skills: ["Other"], otherSkill: "Interpretation" }));
  for (const invalid of [
    { adult: false },
    { commit: false },
    { consent: false },
    { skills: [] },
    { languages: ["Other"] },
    { skills: ["Other"] },
    { skills: ["bad value"] },
    { languages: ["English", "English"] },
    { volunteerExperience: "word ".repeat(101) },
    { email: "one,two@example.org" },
  ])
    assert.equal(volunteer(invalid), null);
});

test("Applications stay open through 15 January in Cameroon", () => {
  assert.equal(recruitmentClosed(Date.parse("2027-01-15T22:59:59Z")), false);
  assert.equal(recruitmentClosed(Date.parse("2027-01-15T23:00:00Z")), true);
});

test("The dashboard rejects missing and incorrect credentials and limits repeated failures", (t) => {
  const saved = process.env.DASHBOARD_ACCESS_KEY;
  t.after(() => {
    if (saved === undefined) delete process.env.DASHBOARD_ACCESS_KEY;
    else process.env.DASHBOARD_ACCESS_KEY = saved;
  });
  process.env.DASHBOARD_ACCESS_KEY = "test-only";
  const req = {
    socket: { remoteAddress: "192.0.2.1" },
    headers: {},
    query: { key: "test-only" },
  };
  assert.equal(dashboardStatus(req, 0), 401);
  req.headers["x-dashboard-key"] = "test-only";
  assert.equal(dashboardStatus(req, 1), 200);
  req.headers["x-dashboard-key"] = "wrong-key";
  for (let i = 0; i < 8; i++) assert.equal(dashboardStatus(req, 5), 401);
  assert.equal(dashboardStatus(req, 6), 429);
  req.headers["x-dashboard-key"] = "test-only";
  assert.equal(dashboardStatus(req, 61000), 200);
  delete process.env.DASHBOARD_ACCESS_KEY;
  assert.equal(dashboardStatus(req), 401);
});

test("Resend is enabled only with a sender and key, and CIYES receipts are role-specific", async (t) => {
  const config = {
    RESEND_API_KEY: "test-only",
    RESEND_FROM: "events@example.org",
  };
  assert.equal(
    mailConfig({ RESEND_API_KEY: "test-only", SMTP_HOST: "original" })
      .SMTP_HOST,
    "original",
  );
  for (const [k, v] of Object.entries(config)) {
    const old = process.env[k];
    t.after(() => {
      if (old === undefined) delete process.env[k];
      else process.env[k] = old;
    });
    process.env[k] = v;
  }
  const sent = [];
  t.mock.method(nodemailer, "createTransport", (options) => {
    assert.equal(options.host, "smtp.resend.com");
    assert.equal(options.secure, true);
    assert.equal(options.port, 465);
    assert.deepEqual(options.auth, { user: "resend", pass: "test-only" });
    return {
      verify: async () => true,
      sendMail: async (msg) => sent.push(msg),
    };
  });
  const { notifyTeamApplicant, sendRegistrationEmail } = await import(
    "../server/api/send-registration-email.js?receipt"
  );
  await notifyTeamApplicant(volunteer());
  await notifyTeamApplicant({
    ...volunteer(),
    competition_slug: "ciyes-2027-ambassadors",
    form_payload: { language: "en" },
  });
  assert.match(sent[0].text, /présélectionnés/);
  assert.match(sent[1].text, /48 hours/);
  assert.equal(sent[0].replyTo, "info.ciyesawards@gmail.com");
  assert.equal(sent[0].from.address, config.RESEND_FROM);
  const legacy = {
    applicantEmail: "test@example.org",
    applicantFirstName: "<test>",
    competitionTitle: "Expo",
    applicationCode: "example",
    isFree: true,
    postSubmitHref: "https://chat.whatsapp.com/example",
  };
  assert.equal((await sendRegistrationEmail(legacy)).ok, true);
  assert.match(sent[2].html, /&lt;test&gt;/);
  assert.equal(
    (
      await sendRegistrationEmail({
        ...legacy,
        postSubmitHref: "https://example.org/",
      })
    ).ok,
    false,
  );
  assert.equal(sent.length, 3);
});

test("Private application reads and edits require staff access, and the public mail relay is closed", async (t) => {
  for (const [key, value] of Object.entries({
    SUPABASE_URL: "https://example.supabase.co",
    SUPABASE_SERVICE_ROLE_KEY: "test-only",
    DASHBOARD_ACCESS_KEY: "test-only",
  })) {
    const old = process.env[key];
    t.after(() => {
      if (old === undefined) delete process.env[key];
      else process.env[key] = old;
    });
    process.env[key] = value;
  }
  const { default: dashboard } = await import(
    "../server/api/dashboard-applications.js?test"
  );
  const { default: old } = await import(
    "../server/api/competition-applications.js?test"
  );
  for (const method of ["GET", "PATCH"]) {
    for (const handler of [dashboard, old]) {
      const res = {
        setHeader(k, v) {
          this[k] = v;
        },
        status(code) {
          this.statusCode = code;
          return this;
        },
        json() {},
        end() {},
      };
      await handler(
        { method, headers: {}, query: { application_code: "test" } },
        res,
      );
      assert.equal(res.statusCode, 401);
      assert.equal(res["Cache-Control"], "no-store");
    }
  }
  const { apiHandlers } = await import("../server/api/manifest.js");
  assert.equal(apiHandlers["send-registration-email"], undefined);
});
