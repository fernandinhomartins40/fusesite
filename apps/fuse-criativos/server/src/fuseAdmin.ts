import { createHmac, timingSafeEqual } from "node:crypto";
import type { IncomingMessage, ServerResponse } from "node:http";

const PREFIX = "/fuse-admin/v1";
const WINDOW_MS = 5 * 60_000;

function reply(response: ServerResponse, status: number, body: unknown) {
  response.writeHead(status, { "content-type": "application/json" });
  response.end(JSON.stringify(body));
}

/**
 * Conector Fuse Admin v1 (painel Fuse Control): só health, o app não tem usuários nem cobrança.
 * Devolve false quando a rota não é do conector. Sem FUSE_ADMIN_KEY (32+) responde 404.
 */
export function handleFuseAdmin(request: IncomingMessage, response: ServerResponse): boolean {
  const target = request.url ?? "/";
  if (!target.startsWith(`${PREFIX}/`)) return false;

  const key = process.env.FUSE_ADMIN_KEY ?? "";
  if (key.length < 32 || request.method !== "GET") {
    reply(response, 404, { error: "not_found" });
    return true;
  }

  const timestamp = String(request.headers["x-fuse-timestamp"] ?? "");
  const expected = Buffer.from(
    createHmac("sha256", key).update(`${timestamp}\nGET\n${target}\n`).digest("hex"),
  );
  const received = Buffer.from(String(request.headers["x-fuse-signature"] ?? ""));
  const fresh = /^\d{13}$/.test(timestamp) && Math.abs(Date.now() - Number(timestamp)) <= WINDOW_MS;
  if (!fresh || expected.length !== received.length || !timingSafeEqual(expected, received)) {
    reply(response, 401, { error: "unauthorized" });
    return true;
  }

  const route = target.slice(PREFIX.length).split("?")[0];
  if (route === "/capabilities") reply(response, 200, { version: "1", app: "fusesite", features: ["health"] });
  else if (route === "/health") {
    reply(response, 200, { ok: true, version: process.env.npm_package_version ?? "0.1.0", checks: {} });
  } else reply(response, 404, { error: "not_found" });
  return true;
}
