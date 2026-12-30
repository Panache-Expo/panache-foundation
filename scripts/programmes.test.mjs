import test from "node:test";
import assert from "node:assert/strict";
import { confirmed, application } from "../server/api/ciyes-programmes.js";
test("Pitch fees require the correct transaction and amount", () => {
  for (const amount of [20000, 35000]) {
    const row = { id: "test", payment_amount: amount };
    const tx = {
      status: "SUCCESSFUL",
      currency: "XAF",
      amount,
      external_reference: "pitch-test",
    };
    assert.ok(confirmed(tx, row));
    for (const change of [
      { amount: 1 },
      { external_reference: "agrihack-test" },
      { currency: "EUR" },
      { status: "PENDING" },
    ]) {
      assert.equal(confirmed({ ...tx, ...change }, row), false);
    }
  }
});
test("Incomplete applications cannot set payment status", () => {
  for (const kind of ["ambassadors", "workshop", "pitch"])
    assert.equal(
      application({
        kind,
        answers: { payment_status: "paid" },
        id: crypto.randomUUID(),
      }),
      null,
    );
});
