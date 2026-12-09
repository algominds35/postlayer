#!/usr/bin/env node
/**
 * Launcher — runs the TypeScript MCP entry with Node's type stripper.
 * Prefer `npm run mcp` from the repository root.
 */
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import path from "node:path";

const here = path.dirname(fileURLToPath(import.meta.url));
const entry = path.join(here, "index.ts");

const child = spawn(
  process.execPath,
  ["--experimental-strip-types", entry],
  { stdio: "inherit", env: process.env },
);

child.on("exit", (code, signal) => {
  if (signal) process.kill(process.pid, signal);
  process.exit(code ?? 1);
});
