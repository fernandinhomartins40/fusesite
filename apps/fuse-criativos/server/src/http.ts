import { createServer, type IncomingMessage, type ServerResponse } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { extname, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";
import { handleFuseAdmin } from "./fuseAdmin.js";
import { createCreativeStudioServer } from "./studio.js";

const landingDist = process.env.FUSE_LANDING_DIST ?? fileURLToPath(new URL("../../landing", import.meta.url));
const contentTypes: Record<string, string> = {
  ".css": "text/css; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".webp": "image/webp",
  ".ico": "image/x-icon",
};

async function serveLanding(pathname: string, response: import("node:http").ServerResponse) {
  let decoded: string;
  try {
    decoded = decodeURIComponent(pathname);
  } catch {
    return false;
  }
  const requestedPath = pathname === "/" ? "index.html" : decoded.replace(/^\/+/, "");
  const filePath = resolve(landingDist, requestedPath);

  if (relative(landingDist, filePath).startsWith("..")) return false;

  try {
    if (!(await stat(filePath)).isFile()) return false;
    response.writeHead(200, {
      "cache-control": requestedPath === "index.html" ? "no-cache" : "public, max-age=31536000, immutable",
      "content-type": contentTypes[extname(filePath)] ?? "application/octet-stream",
    });
    response.end(await readFile(filePath));
    return true;
  } catch {
    return false;
  }
}

/** Maior corpo aceito em /criativos/mcp. Pedidos MCP são pequenos; o limite evita que um corpo enorme encha a memória. */
export const MAX_BODY_BYTES = 1024 * 1024;

function json(response: ServerResponse, status: number, value: unknown) {
  response.writeHead(status, { "content-type": "application/json" });
  response.end(JSON.stringify(value));
}

/** Erro JSON-RPC sem id, como o transporte MCP responde a pedidos que não consegue ler. */
function rpcError(response: ServerResponse, status: number, code: number, message: string) {
  json(response, status, { jsonrpc: "2.0", error: { code, message }, id: null });
}

async function readBody(request: IncomingMessage): Promise<Buffer | "too_large"> {
  const chunks: Buffer[] = [];
  let size = 0;
  for await (const chunk of request) {
    size += chunk.length;
    if (size > MAX_BODY_BYTES) return "too_large";
    chunks.push(Buffer.from(chunk));
  }
  return Buffer.concat(chunks);
}

async function handle(request: IncomingMessage, response: ServerResponse) {
  if (handleFuseAdmin(request, response)) return;

  const url = new URL(request.url ?? "/", `http://${request.headers.host ?? "localhost"}`);
  const isLandingHost = ["fusesite.com.br", "www.fusesite.com.br"].includes(url.hostname);

  if (request.method === "GET" && isLandingHost && (await serveLanding(url.pathname, response))) {
    return;
  }

  if (request.method === "GET" && url.pathname === "/health") {
    json(response, 200, { status: "ok", service: "fuse-mcp-platform" });
    return;
  }

  if (url.pathname !== "/criativos/mcp") {
    json(response, 404, { error: "not_found" });
    return;
  }

  const raw = await readBody(request);
  if (raw === "too_large") {
    rpcError(response, 413, -32600, "Request body too large");
    return;
  }
  let body: unknown;
  if (raw.length > 0) {
    try {
      body = JSON.parse(raw.toString("utf8"));
    } catch {
      rpcError(response, 400, -32700, "Parse error");
      return;
    }
  }
  const transport = new StreamableHTTPServerTransport({ sessionIdGenerator: undefined });
  const mcpServer = createCreativeStudioServer();
  await mcpServer.connect(transport);
  await transport.handleRequest(request, response, body);
}

/**
 * Servidor HTTP do FUSE MCP. Um erro num pedido responde 500 a esse pedido e não derruba o
 * processo (antes, um JSON inválido em /criativos/mcp encerrava o Node e o site junto).
 */
export function createHttpServer() {
  return createServer((request, response) => {
    handle(request, response).catch((error: unknown) => {
      console.error(JSON.stringify({ event: "request_failed", error: String(error) }));
      if (!response.headersSent) json(response, 500, { error: "internal_error" });
      else response.end();
    });
  });
}
