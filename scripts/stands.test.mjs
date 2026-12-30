import test from "node:test";
import assert from "node:assert/strict";
import nodemailer from "nodemailer";

Object.assign(process.env, {
  SUPABASE_URL: "https://db.invalid",
  SUPABASE_SERVICE_ROLE_KEY: "fixture",
  MISS_PANACHE_CAMPAY_BASE_URL: "https://pay.invalid",
  MISS_PANACHE_CAMPAY_APP_USERNAME: "miss-panache",
  MISS_PANACHE_CAMPAY_APP_PASSWORD: "test",
  CAMPAY_APP_USERNAME: "wrong-route",
  RESEND_API_KEY: "test",
  RESEND_FROM: "test@example.org",
});
const {
  default: handler,
  standOrder,
  standFee,
  standStatus,
} = await import("../server/api/ciyes-stands.js");
const start = {
  action: "start",
  id: crypto.randomUUID(),
  name: "Demo Exhibitor",
  phone: "677123456",
  business: "Demo | Market",
  email: "demo@example.org",
  exhibit: "Art",
  lang: "fr",
  amount: standFee(),
};
async function call(body) {
  let result;
  await handler(
    { method: body ? "POST" : "GET", body },
    {
      setHeader() {},
      end(json) {
        result = { code: this.statusCode, ...JSON.parse(json) };
      },
    },
  );
  return result;
}

test("Douala fee boundary, incomplete forms and account isolation", async () => {
  assert.equal(standFee(Date.parse("2027-03-01T22:59:59Z")), 50000);
  assert.equal(standFee(Date.parse("2027-03-01T23:00:00Z")), 75000);
  assert.equal((await call({ ...start, amount: 1 })).code, 409);
  assert.equal((await call({ ...start, phone: "abc" })).code, 400);
  assert.equal((await call({ ...start, email: "a@b.c,z@d.e" })).code, 400);
  delete process.env.MISS_PANACHE_CAMPAY_APP_USERNAME;
  try {
    assert.equal((await call()).code, 503);
  } finally {
    process.env.MISS_PANACHE_CAMPAY_APP_USERNAME = "miss-panache";
  }
});

test("A provider result must belong to the exact stand and quoted rate", () => {
  const row = { ...standOrder(start, 75000), payment_reference: "reference" };
  const tx = {
    reference: "reference",
    external_reference: "ciyes-stand-" + row.id,
    amount: "75000",
    currency: "XAF",
    status: "SUCCESSFUL",
  };
  assert.equal(standStatus(row, tx), "paid");
  assert.equal(standStatus(row, { ...tx, status: "PENDING" }), "pending");
  assert.equal(standStatus(row, { ...tx, status: "FAILED" }), "payment_failed");
  for (const mismatch of [
    { reference: "other" },
    { external_reference: "pitch-" + row.id },
    { amount: 50000 },
    { currency: "USD" },
  ]) {
    assert.equal(standStatus(row, { ...tx, ...mismatch }), "review");
  }
});

test("Reservation retries use one Miss Panache link and only a confirmed payment sends receipts", async (t) => {
  const emails = [];
  t.mock.method(nodemailer, "createTransport", () => ({
    verify: async () => true,
    sendMail: async (m) => emails.push(m),
  }));
  let row, request, transaction, credentials;
  let links = 0;
  const link = "https://www.campay.net/pay/example";
  t.mock.method(globalThis, "fetch", async (input, opts = {}) => {
    const url = new URL(input);
    const data = opts.body && JSON.parse(opts.body);
    if (
      url.hostname === "db.invalid" &&
      url.pathname === "/rest/v1/competition_applications"
    ) {
      if (opts.method === "POST") {
        if (row) return Response.json({ code: "23505" }, { status: 409 });
        row = data;
        return new Response(null, { status: 201 });
      }
      if (opts.method === "PATCH") {
        Object.assign(row, data);
        return Response.json({ id: row.id });
      }
      return Response.json([row]);
    }
    if (url.href === "https://pay.invalid/api/token/") {
      credentials = data;
      return Response.json({ token: "mock" });
    }
    if (url.href === "https://pay.invalid/api/get_payment_link/") {
      links++;
      request = data;
      return Response.json({ link, reference: "ref" });
    }
    if (url.href === "https://pay.invalid/api/transaction/ref/")
      return transaction
        ? Response.json(transaction)
        : Response.json({}, { status: 404 });
    throw Error("Unexpected test request");
  });
  assert.deepEqual(await call(start), { code: 200, link });
  assert.equal(credentials.username, "miss-panache");
  assert.equal(row.competition_slug, "ciyes-2027-stands");
  assert.equal(request.description, row.form_payload.description);
  assert.ok(request.description.includes(row.form_payload.receipt));
  assert.match(
    request.description,
    /CIYES 2027 Exhibition stand x1 Douala .*XAF .*Demo Market .*3456/,
  );
  assert.ok(!request.description.includes(start.phone));
  assert.equal(request.amount, String(start.amount));
  assert.ok(request.redirect_url.includes(start.id));
  assert.equal((await call(start)).link, link);
  assert.equal(links, 1);
  const verify = { action: "verify", id: start.id, status: "paid" };
  transaction = {
    amount: 1,
    currency: "XAF",
    status: "SUCCESSFUL",
    external_reference: request.external_reference,
    reference: "ref",
  };
  assert.equal((await call(verify)).status, "review");
  assert.equal(row.payment_status, "pending");
  assert.equal(emails.length, 0);
  transaction.amount = start.amount;
  for (let i = 0; i < 2; i++) {
    const response = await call(verify);
    assert.deepEqual(response, {
      code: 200,
      status: "paid",
      receipt: row.form_payload.receipt,
      amount: start.amount,
    });
  }
  assert.equal(emails.length, 2);
  assert.match(emails[0].subject, /Paiement confirmé/);
  assert.ok(emails[0].text.includes(row.form_payload.receipt));
});
