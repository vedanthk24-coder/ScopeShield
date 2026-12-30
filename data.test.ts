import test from "node:test";
import assert from "node:assert/strict";
import { demo, report, price, notes } from "./data.ts";
test("monthly Home totals equal client rows, excluding prior months", async () => {
  const d = await demo().read();
  d.requests.push({ ...d.requests[3], month: "2000-1" });
  const t = report(d);
  assert.equal(t.recovered, 123000);
  assert.equal(t.waiting, 35000);
  assert.deepEqual(
    t.rows.map((r) => r.recovered),
    [15000, 27500, 10000, 27500, 18000, 0, 25000],
  );
  assert.deepEqual(
    t.rows.map((r) => r.waiting),
    [7500, 17500, 10000, 0, 0, 0, 0],
  );
});
test("quote, send, approve once and decline another", async () => {
  const db = demo();
  const r = await db.log({
    client: 0,
    work: "Rush report",
    status: "Needs quote",
    cents: 500,
  });
  assert.equal(report(await db.read()).waiting, 35000);
  await db.quote(r.id, price("10.05"));
  assert.equal(report(await db.read()).waiting, 36005);
  await db.decide(r.id, "Approved", notes[0]);
  await assert.rejects(db.decide(r.id, "Declined", ""));
  await db.decide(0, "Declined", "");
  const d = await db.read();
  assert.equal(d.requests[0].status, "Approved");
  assert.equal(d.requests[1].status, "Declined");
  assert.equal(d.approvals[0].note, notes[0]);
  assert.equal(report(d).waiting, 27500);
  assert.equal(report(d).recovered, 124005);
});
test("logging a priced extra affects waiting only, included work stays free", async () => {
  const db = demo();
  const input = { client: 1, work: "Rush report", cents: 17500 };
  await db.log({ ...input, status: "Waiting for client" });
  const included = await db.log({ ...input, status: "Included" });
  assert.equal(included.cents, 0);
  const t = report(await db.read());
  assert.equal(t.waiting, 52500);
  assert.equal(t.recovered, 123000);
  assert.equal(t.rows[1].waiting, 35000);
  await assert.rejects(db.decide(included.id, "Approved", ""));
  await assert.rejects(
    db.log({ ...input, status: "Waiting for client", cents: price("1.999") }),
  );
});
