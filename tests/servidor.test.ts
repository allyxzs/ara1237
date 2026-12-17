import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { makeServer } from "../src/servidor.ts";
let server: ReturnType<typeof makeServer>; let base = "";
before(async () => { server = makeServer(); await new Promise<void>((r) => server.listen(0, "127.0.0.1", r));
  const a = server.address(); base = `http://127.0.0.1:${typeof a === "object" && a ? a.port : 0}`; });
after(() => server.close());
test("health, demo, POST and page", async () => {
  const h = await (await fetch(base + "/api/health")).json();
  assert.deepEqual(h, { ok: true, agente: "ara1237", porta: 12370 });
  const d = await (await fetch(base + "/api/demo")).json();
  assert.ok(d.input && d.result.summary && Array.isArray(d.result.items));
  const p = await fetch(base + "/api/analyze", { method: "POST", headers: { "Content-Type": "application/json" }, body: '{"assets":[{"name":"A","mtbfHours":99,"mttrHours":1,"failures":1,"operatingHours":99,"targetAvailabilityPct":98}]}' });
  assert.equal(p.status, 200);
  const bad = await fetch(base + "/api/analyze", { method: "POST", body: "{bad" });
  assert.equal(bad.status, 400);
  const page = await (await fetch(base + "/")).text();
  assert.ok(page.includes('data-lang="es"'));
});
