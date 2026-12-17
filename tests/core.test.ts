import { test } from "node:test";
import assert from "node:assert/strict";
import { analyze, parseInput, chartSvg, demoText, DEMO_INPUT } from "../src/core.ts";

test("availability = MTBF/(MTBF+MTTR) with gap and status", () => {
  const r = analyze([{ name: "A", mtbfHours: 99, mttrHours: 1, failures: 2, operatingHours: 198, targetAvailabilityPct: 99 }]);
  assert.equal(r.items[0].availabilityPct, 99);
  assert.equal(r.items[0].gapPp, 0);
  assert.equal(r.items[0].status, "on-target");
  assert.equal(r.items[0].downtimeHours, 2);
  assert.equal(r.items[0].observedMtbfHours, 99);
});
test("below-target and watch bands, sorted worst first", () => {
  const r = analyze(DEMO_INPUT.assets);
  assert.equal(r.summary.assets, 6);
  assert.ok(r.items[0].gapPp <= r.items[5].gapPp);
  assert.ok(r.items.some((i) => i.status === "below-target"));
  assert.equal(r.summary.totalDowntimeHours, 18 + 16 + 45 + 6 + 72 + 15);
});
test("validation rejects bad input", () => {
  assert.throws(() => analyze([]));
  assert.throws(() => analyze([{ name: "A", mtbfHours: 0, mttrHours: 1, failures: 0, operatingHours: 0, targetAvailabilityPct: 99 }]));
  assert.throws(() => parseInput({ nope: 1 }));
  assert.equal(parseInput(DEMO_INPUT).length, 6);
});
test("demo and chart are deterministic", () => {
  assert.equal(demoText("en"), demoText("en"));
  assert.ok(demoText("pt").includes("Painel de Manutenção"));
  assert.ok(demoText("es").includes("Panel de Mantenimiento"));
  assert.equal(chartSvg(), chartSvg());
  assert.ok(chartSvg().includes("ARA 1237"));
});
