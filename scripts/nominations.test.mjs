import test from "node:test";
import assert from "node:assert/strict";
import {
  awards,
  groups,
  fields,
  invalid,
  validFiles,
  organisation,
} from "../shared/nominations.js";
import handler from "../server/api/ciyes-nominations.js";
test("catalogue, organisation and evidence rules", () => {
  assert.equal(groups.length, 13);
  assert.equal(new Set(awards.map((a) => a[0])).size, 30);
  assert.equal(awards.filter((a) => organisation(a[0])).length, 6);
  assert.ok(validFiles("other", []));
  assert.ok(!validFiles("self", ["application/pdf"]));
  assert.ok(validFiles("self", ["application/pdf", "image/jpeg"]));
  assert.ok(!validFiles("other", ["video/mp4"]));
});
for (const path of ["self", "other"])
  test(path + " nomination", () => {
    const a = { path, lang: "en", award: "Startup", recognition: "yes" };
    const data = {
      ...Object.fromEntries(fields(a).map((k) => [k, "Example"])),
      ...a,
      email: "test@example.org",
      phone: "+237600000000",
      consent: true,
      links: "",
      about: "a ".repeat(100),
      impact: "b ".repeat(250),
      why: "c ".repeat(150),
    };
    assert.equal(invalid(data), "");
    for (const [key, value] of Object.entries({
      about: "a ".repeat(99),
      impact: "b ".repeat(251),
      consent: false,
      organisation: "",
      award: "People’s Choice",
      ...(path === "other" ? { why: "" } : { details: "" }),
    }))
      assert.equal(invalid({ ...data, [key]: value }), key);
  });
test("private requests require dashboard access", async () => {
  for (const action of ["list", "review", "toggle", "file"])
    await handler(
      { headers: {}, method: "POST", body: { action } },
      {
        setHeader() {},
        status(code) {
          assert.equal(code, 401);
          return { json() {} };
        },
      },
    );
});
