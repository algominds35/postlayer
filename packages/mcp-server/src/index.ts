#!/usr/bin/env node
/**
 * PostLayer MCP server (stdio) — architecture scaffold.
 *
 * Authenticates to `/api/v1` with POSTLAYER_API_KEY (workspace key).
 * Does not use Meta app secrets. Not a hosted multi-agent product.
 *
 * Run from repo root:
 *   POSTLAYER_API_KEY=pl_… POSTLAYER_BASE_URL=http://localhost:3000 npm run mcp
 */

import { clientFromEnv } from "./client.ts";
import {
  handleMcpTool,
  mcpToolDefinitions,
  MCP_CONSENT_NOTICE,
} from "./tools.ts";

type JsonRpcId = string | number | null;

type JsonRpcRequest = {
  jsonrpc?: string;
  id?: JsonRpcId;
  method?: string;
  params?: Record<string, unknown>;
};

const SERVER_INFO = {
  name: "postlayer-mcp",
  version: "0.1.0",
};

function writeMessage(message: unknown) {
  const body = JSON.stringify(message);
  const buf = Buffer.from(body, "utf8");
  process.stdout.write(`Content-Length: ${buf.length}\r\n\r\n`);
  process.stdout.write(buf);
}

function ok(id: JsonRpcId | undefined, result: unknown) {
  if (id === undefined) return;
  writeMessage({ jsonrpc: "2.0", id, result });
}

function fail(id: JsonRpcId | undefined, code: number, message: string) {
  if (id === undefined) return;
  writeMessage({
    jsonrpc: "2.0",
    id: id ?? null,
    error: { code, message },
  });
}

async function handleRequest(msg: JsonRpcRequest) {
  const method = msg.method ?? "";
  const id = msg.id;
  const params = msg.params ?? {};

  switch (method) {
    case "initialize":
      ok(id, {
        protocolVersion: "2024-11-05",
        capabilities: { tools: {} },
        serverInfo: SERVER_INFO,
        instructions:
          "PostLayer local MCP scaffold. Tools wrap /api/v1 with your workspace API key. " +
          MCP_CONSENT_NOTICE,
      });
      return;
    case "notifications/initialized":
    case "initialized":
      return;
    case "ping":
      ok(id, {});
      return;
    case "tools/list":
      ok(id, {
        tools: mcpToolDefinitions.map((t) => ({
          name: t.name,
          description: t.description,
          inputSchema: t.inputSchema,
        })),
      });
      return;
    case "tools/call": {
      const name = typeof params.name === "string" ? params.name : "";
      const args =
        params.arguments && typeof params.arguments === "object"
          ? (params.arguments as Record<string, unknown>)
          : {};
      try {
        const client = clientFromEnv(process.env);
        const result = await handleMcpTool(name, args, client);
        ok(id, result);
      } catch (err) {
        const message = err instanceof Error ? err.message : String(err);
        ok(id, {
          content: [{ type: "text", text: JSON.stringify({ error: message }) }],
          isError: true,
        });
      }
      return;
    }
    default:
      if (id !== undefined) {
        fail(id, -32601, `Method not found: ${method}`);
      }
  }
}

/** Minimal MCP stdio framing (Content-Length headers) + newline-delimited JSON fallback. */
async function main() {
  process.stderr.write(
    `[postlayer-mcp] starting (${SERVER_INFO.version}); ${MCP_CONSENT_NOTICE}\n`,
  );

  let buffer = Buffer.alloc(0);

  for await (const chunk of process.stdin) {
    buffer = Buffer.concat([buffer, chunk as Buffer]);

    while (true) {
      const headerEnd = buffer.indexOf("\r\n\r\n");
      if (headerEnd !== -1) {
        const header = buffer.subarray(0, headerEnd).toString("utf8");
        const match = /Content-Length:\s*(\d+)/i.exec(header);
        if (!match) {
          buffer = buffer.subarray(headerEnd + 4);
          continue;
        }
        const length = Number(match[1]);
        const bodyStart = headerEnd + 4;
        if (buffer.length < bodyStart + length) break;
        const body = buffer.subarray(bodyStart, bodyStart + length).toString("utf8");
        buffer = buffer.subarray(bodyStart + length);
        let msg: JsonRpcRequest;
        try {
          msg = JSON.parse(body) as JsonRpcRequest;
        } catch {
          continue;
        }
        await handleRequest(msg);
        continue;
      }

      // Fallback: newline-delimited JSON (handy for manual smoke tests)
      const nl = buffer.indexOf("\n");
      if (nl === -1) break;
      const line = buffer.subarray(0, nl).toString("utf8").trim();
      buffer = buffer.subarray(nl + 1);
      if (!line || line.startsWith("Content-Length")) continue;
      try {
        const msg = JSON.parse(line) as JsonRpcRequest;
        await handleRequest(msg);
      } catch {
        // ignore partial / non-JSON
      }
    }
  }
}

main().catch((err) => {
  process.stderr.write(`[postlayer-mcp] fatal: ${err}\n`);
  process.exit(1);
});
