// ARA 1237 Maintenance Panel — core (stdlib only, zero dependencies).
export interface Asset { name: string; mtbfHours: number; mttrHours: number; failures: number; operatingHours: number; targetAvailabilityPct: number; }
export interface AssetResult { name: string; availabilityPct: number; mtbfHours: number; mttrHours: number; observedMtbfHours: number; downtimeHours: number; gapPp: number; status: string; }
const r2 = (x: number): number => Math.round(x * 100) / 100;
export function analyze(assets: Asset[]): { summary: Record<string, number>; items: AssetResult[] } {
  if (!Array.isArray(assets) || assets.length === 0) throw new Error("assets must be a non-empty array");
  const items = assets.map((a) => {
    if (!a || typeof a.name !== "string" || !a.name) throw new Error("each asset needs a name");
    for (const k of ["mtbfHours","mttrHours","failures","operatingHours","targetAvailabilityPct"] as const) {
      if (typeof a[k] !== "number" || !Number.isFinite(a[k]) || a[k] < 0) throw new Error(`${a.name}: ${k} must be a number >= 0`);
    }
    if (a.mtbfHours <= 0) throw new Error(`${a.name}: mtbfHours must be > 0`);
    if (a.targetAvailabilityPct > 100) throw new Error(`${a.name}: targetAvailabilityPct must be <= 100`);
    const availabilityPct = r2((a.mtbfHours / (a.mtbfHours + a.mttrHours)) * 100);
    const gapPp = r2(availabilityPct - a.targetAvailabilityPct);
    return { name: a.name, availabilityPct, mtbfHours: a.mtbfHours, mttrHours: a.mttrHours,
      observedMtbfHours: a.failures > 0 ? r2(a.operatingHours / a.failures) : a.operatingHours,
      downtimeHours: r2(a.failures * a.mttrHours), gapPp,
      status: gapPp >= 0 ? "on-target" : gapPp >= -2 ? "watch" : "below-target" };
  }).sort((x, y) => x.gapPp - y.gapPp);
  const summary = { assets: items.length,
    avgAvailabilityPct: r2(items.reduce((t, i) => t + i.availabilityPct, 0) / items.length),
    totalDowntimeHours: r2(items.reduce((t, i) => t + i.downtimeHours, 0)),
    belowTarget: items.filter((i) => i.status === "below-target").length,
    watch: items.filter((i) => i.status === "watch").length };
  return { summary, items };
}
export function parseInput(raw: unknown): Asset[] {
  if (Array.isArray(raw)) return raw as Asset[];
  const o = raw as { assets?: Asset[] };
  if (o && Array.isArray(o.assets)) return o.assets;
  throw new Error('expected {"assets":[...]} or an array');
}
export const DEMO_INPUT: { assets: Asset[] } = { assets: [
  { name: "Press P-01", mtbfHours: 720, mttrHours: 6, failures: 3, operatingHours: 2100, targetAvailabilityPct: 99 },
  { name: "Lathe L-02", mtbfHours: 480, mttrHours: 4, failures: 4, operatingHours: 1900, targetAvailabilityPct: 99 },
  { name: "Oven O-03", mtbfHours: 300, mttrHours: 9, failures: 5, operatingHours: 1500, targetAvailabilityPct: 98.5 },
  { name: "Pump B-04", mtbfHours: 900, mttrHours: 3, failures: 2, operatingHours: 1750, targetAvailabilityPct: 99.5 },
  { name: "Crane C-05", mtbfHours: 240, mttrHours: 12, failures: 6, operatingHours: 1400, targetAvailabilityPct: 98 },
  { name: "Mixer M-06", mtbfHours: 600, mttrHours: 5, failures: 3, operatingHours: 1800, targetAvailabilityPct: 99 },
]};
export function chartSvg(): string {
  const { items } = analyze(DEMO_INPUT.assets);
  const rows = items.map((i, idx) => {
    const y = 56 + idx * 44, w = Math.max(0, Math.min(560, (i.availabilityPct - 90) * 56));
    return `<text x="24" y="${y + 18}" fill="#fef9c3" font-family="system-ui" font-size="15">${i.name}</text>` +
      `<rect x="170" y="${y}" width="560" height="24" rx="12" fill="#ffffff22"/>` +
      `<rect x="170" y="${y}" width="${w.toFixed(1)}" height="24" rx="12" fill="#facc15"/>` +
      `<text x="742" y="${y + 18}" fill="#fef9c3" font-family="system-ui" font-size="15">${i.availabilityPct.toFixed(2)}%</text>`;
  }).join("\n");
  return `<svg xmlns="http://www.w3.org/2000/svg" width="860" height="${80 + items.length * 44}" viewBox="0 0 860 ${80 + items.length * 44}">\n` +
    `<rect width="100%" height="100%" fill="#171204"/>\n` +
    `<text x="24" y="34" fill="#facc15" font-family="system-ui" font-size="20" font-weight="bold">ARA 1237 · Availability by asset (90–100% scale)</text>\n${rows}\n</svg>\n`;
}
export function demoText(lang: string): string {
  const { summary, items } = analyze(DEMO_INPUT.assets);
  const title = lang === "pt" ? "ARA 1237 · Painel de Manutenção — demo (ativos fictícios, 2026-12-17)"
    : lang === "es" ? "ARA 1237 · Panel de Mantenimiento — demo (activos ficticios, 2026-12-17)"
    : "ARA 1237 · Maintenance Panel — demo (fictional assets, 2026-12-17)";
  const lines = items.map((i) => `  ${i.name.padEnd(12)} availability ${i.availabilityPct.toFixed(2)}%  MTBF ${i.mtbfHours}h  MTTR ${i.mttrHours}h  downtime ${i.downtimeHours}h  gap ${i.gapPp >= 0 ? "+" : ""}${i.gapPp.toFixed(2)}pp  ${i.status}`);
  return [title, `Assets: ${summary.assets} · Avg availability: ${summary.avgAvailabilityPct.toFixed(2)}% · Total downtime: ${summary.totalDowntimeHours}h · Below target: ${summary.belowTarget} · Watch: ${summary.watch}`, ...lines].join("\n");
}
