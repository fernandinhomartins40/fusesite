import { createHmac } from "node:crypto";
import { createServer, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import { afterAll, beforeAll, beforeEach, expect, it } from "vitest";
import { handleFuseAdmin } from "./fuseAdmin.js";

const KEY = "k".repeat(64);
let server: Server;
let base: string;

beforeAll(async () => {
  server = createServer((request, response) => {
    if (!handleFuseAdmin(request, response)) response.writeHead(204).end();
  });
  await new Promise<void>((done) => server.listen(0, "127.0.0.1", done));
  base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
});
afterAll(() => {
  server.close();
});
beforeEach(() => {
  process.env.FUSE_ADMIN_KEY = KEY;
});

function call(path: string, timestamp = Date.now(), key = KEY) {
  const signature = createHmac("sha256", key).update(`${timestamp}\nGET\n${path}\n`).digest("hex");
  return fetch(base + path, {
    headers: { "x-fuse-timestamp": String(timestamp), "x-fuse-signature": signature },
  });
}

it("responde só com assinatura válida e dentro da janela", async () => {
  const ok = await call("/fuse-admin/v1/health?a=1");
  expect(ok.status).toBe(200);
  expect(await ok.json()).toMatchObject({ ok: true });
  expect((await call("/fuse-admin/v1/health", Date.now(), "x".repeat(64))).status).toBe(401);
  expect((await call("/fuse-admin/v1/health", Date.now() - 301_000)).status).toBe(401);
  expect((await fetch(`${base}/fuse-admin/v1/health`)).status).toBe(401);
});

it("404 sem chave e não toca nas outras rotas", async () => {
  delete process.env.FUSE_ADMIN_KEY;
  expect((await call("/fuse-admin/v1/health")).status).toBe(404);
  expect((await fetch(`${base}/health`)).status).toBe(204);
});
