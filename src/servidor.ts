import { createServer, type Server } from "node:http";
import { analyze, parseInput, DEMO_INPUT } from "./core.ts";
import { paginaHtml } from "./pagina.ts";
export function makeServer(): Server {
  return createServer((req, res) => {
    const send = (code: number, type: string, body: string) => {
      res.writeHead(code, { "Content-Type": type }); res.end(body);
    };
    if (req.method === "GET" && req.url === "/api/health")
      return send(200, "application/json", JSON.stringify({ ok: true, agente: "ara1237", porta: 12370 }));
    if (req.method === "GET" && req.url === "/api/demo")
      return send(200, "application/json", JSON.stringify({ input: DEMO_INPUT, result: analyze(DEMO_INPUT.assets) }));
    if (req.method === "POST" && req.url === "/api/analyze") {
      let body = ""; req.on("data", (c) => { body += c; if (body.length > 1_000_000) req.destroy(); });
      req.on("end", () => {
        try { send(200, "application/json", JSON.stringify(analyze(parseInput(JSON.parse(body))))); }
        catch (e) { send(400, "application/json", JSON.stringify({ error: String((e as Error).message) })); }
      });
      return;
    }
    if (req.method === "GET" && (req.url === "/" || req.url === "/index.html"))
      return send(200, "text/html; charset=utf-8", paginaHtml());
    send(404, "application/json", JSON.stringify({ error: "not found" }));
  });
}
export function serve(): void {
  makeServer().listen(12370, "127.0.0.1", () =>
    console.log("ARA 1237 Maintenance Panel at http://127.0.0.1:12370"));
}
