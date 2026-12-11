import { mkdtempSync, writeFileSync } from "node:fs";
import { request, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, beforeAll, expect, it } from "vitest";

const landing = mkdtempSync(join(tmpdir(), "landing-"));
writeFileSync(join(landing, "index.html"), "<h1>landing</h1>");
process.env.FUSE_LANDING_DIST = landing;
const { createHttpServer, MAX_BODY_BYTES } = await import("./http.js");

let server: Server;
let base: string;

beforeAll(async () => {
  server = createHttpServer();
  await new Promise<void>((done) => server.listen(0, "127.0.0.1", done));
  base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
});
afterAll(() => {
  server.close();
});

const mcpHeaders = { "content-type": "application/json", accept: "application/json, text/event-stream" };

/** GET com Host próprio (o fetch do Node ignora o cabeçalho Host). */
function getAs(host: string, path: string): Promise<{ status: number; text: string }> {
  return new Promise((done, fail) => {
    const req = request(`${base}${path}`, { headers: { host } }, (res) => {
      let text = "";
      res.on("data", (c) => (text += c));
      res.on("end", () => done({ status: res.statusCode ?? 0, text }));
    });
    req.on("error", fail);
    req.end();
  });
}

async function healthy() {
  const r = await fetch(`${base}/health`);
  return r.status === 200 && (await r.json()).status === "ok";
}

it("JSON inválido em /criativos/mcp responde 400 e o servidor segue no ar", async () => {
  const r = await fetch(`${base}/criativos/mcp`, { method: "POST", headers: mcpHeaders, body: "{quebrado" });
  expect(r.status).toBe(400);
  expect(await r.json()).toMatchObject({ jsonrpc: "2.0", error: { code: -32700 }, id: null });
  expect(await healthy()).toBe(true);
});

it("corpo acima do limite responde 413 sem ler tudo", async () => {
  const body = "x".repeat(MAX_BODY_BYTES + 1);
  const r = await fetch(`${base}/criativos/mcp`, { method: "POST", headers: mcpHeaders, body });
  expect(r.status).toBe(413);
  expect(await healthy()).toBe(true);
});

it("caminho com %-codificação inválida no site não derruba o servidor", async () => {
  const r = await getAs("fusesite.com.br", "/%E0%A4%A");
  expect(r.status).toBe(404);
  expect(await healthy()).toBe(true);
});

it("site e MCP continuam respondendo", async () => {
  const site = await getAs("fusesite.com.br", "/");
  expect(site.status).toBe(200);
  expect(site.text).toContain("landing");

  const init = await fetch(`${base}/criativos/mcp`, {
    method: "POST",
    headers: mcpHeaders,
    body: JSON.stringify({
      jsonrpc: "2.0",
      id: 1,
      method: "initialize",
      params: { protocolVersion: "2025-03-26", capabilities: {}, clientInfo: { name: "teste", version: "0" } },
    }),
  });
  expect(init.status).toBe(200);
  expect(await init.text()).toContain("serverInfo");
});
