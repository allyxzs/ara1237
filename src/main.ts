import { readFileSync } from "node:fs";
import { analyze, parseInput, chartSvg, demoText } from "./core.ts";
import { serve } from "./servidor.ts";
const args = process.argv.slice(2);
const langIdx = args.indexOf("--lang");
const lang = langIdx >= 0 ? args[langIdx + 1] : "en";
const cmd = args.find((a) => !a.startsWith("--") && a !== lang) || "demo";
if (cmd === "--version" || cmd === "version" || args.includes("--version")) console.log("ara1237 1.0.0");
else if (cmd === "demo") console.log(demoText(lang));
else if (cmd === "grafico") process.stdout.write(chartSvg());
else if (cmd === "serve") serve();
else if (cmd === "analyze") {
  const path = args[args.indexOf("analyze") + 1];
  if (!path) { console.error("usage: ara1237 analyze exemplo/assets.json [--json]"); process.exit(2); }
  const result = analyze(parseInput(JSON.parse(readFileSync(path, "utf-8"))));
  if (args.includes("--json")) console.log(JSON.stringify(result, null, 2));
  else {
    console.log(`Assets: ${result.summary.assets} · Avg availability: ${result.summary.avgAvailabilityPct.toFixed(2)}% · Downtime: ${result.summary.totalDowntimeHours}h · Below target: ${result.summary.belowTarget}`);
    for (const i of result.items) console.log(`  ${i.name} ${i.availabilityPct.toFixed(2)}% gap ${i.gapPp.toFixed(2)}pp ${i.status}`);
  }
} else { console.error("commands: demo | analyze <file.json> [--json] | grafico | serve | --version [--lang en|pt|es]"); process.exit(2); }
