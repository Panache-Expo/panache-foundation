import test from "node:test";
import assert from "node:assert/strict";
import { CIYES_PRO_PLANS, testerReceipt } from "../shared/ciyes-pro.js";
import { buildTesterOrder, paymentStatus } from "../server/api/ciyes-testers.js";
const member = {id:"demo", whatsapp_phone:"+237600001234"};
const id = "d78a64bb-adb7-4e6c-a752-424be7b71cda";
test("Provider ledger identifies each prepaid term without exposing the full number", () => {
  assert.deepEqual(CIYES_PRO_PLANS.map(p=>p.priceXaf), [22350,37250,67050]);
  for (const plan of CIYES_PRO_PLANS) for (const fr of [true,false]) {
    const order = buildTesterOrder(id,member,"Atelier Mboa",plan,fr);
    assert.equal(order.external_reference,"CIYES-PRO-"+plan.months+"M-"+id);
    for (const text of [testerReceipt(id),"CIYES Pro", "Atelier Mboa", "****1234",plan.priceXaf+" XAF",plan.months+(fr?" mois dès lancement":" months from launch")])
      assert.ok(order.description.includes(text));
    assert.ok(!order.description.includes(member.whatsapp_phone.slice(1)));
  }
});
test("Only confirmed payments with the correct references, amount and currency qualify", () => {
  const order = {...buildTesterOrder(id,member,"Demo",CIYES_PRO_PLANS[1],false),campay_reference:"provider-1"};
  const tx={reference:"provider-1",external_reference:order.external_reference,status:"SUCCESSFUL",currency:"XAF",amount:"37250"};
  assert.equal(paymentStatus(order,tx),"paid");
  for(const wrong of [{amount:1},{amount:67050},{currency:"USD"},{external_reference:"other"},{reference:"other"}])
    assert.equal(paymentStatus(order,{...tx,...wrong}),"review");
  assert.equal(paymentStatus(order,{...tx,status:"PENDING"}),"pending");
  assert.equal(paymentStatus(order,{...tx,status:"FAILED"}),"failed");
});
