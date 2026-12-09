import fs from "node:fs";
import path from "node:path";

export function parseEnvContent(content: string): Record<string, string> {
  const result: Record<string, string> = {};
  const normalized = content.replace(/^\uFEFF/, "");

  for (const rawLine of normalized.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;

    const eqIdx = line.indexOf("=");
    if (eqIdx === -1) continue;

    const key = line.slice(0, eqIdx).trim();
    if (!key) continue;

    let value = line.slice(eqIdx + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"') && value.length >= 2) ||
      (value.startsWith("'") && value.endsWith("'") && value.length >= 2)
    ) {
      value = value.slice(1, -1);
    }

    result[key] = value;
  }

  return result;
}

/**
 * Loads .env from either CWD or backend/ root so starting Bun from the
 * monorepo root or inside backend/ resolves backend/.env consistently.
 * Never overwrites variables already provided by the host environment.
 */
export function loadBackendEnv(candidatePaths?: string[]): string | null {
  const candidates = candidatePaths ?? [
    path.resolve(process.cwd(), ".env"),
    path.resolve(import.meta.dir, "..", ".env"),
  ];

  for (const envPath of candidates) {
    if (!fs.existsSync(envPath)) continue;
    const parsed = parseEnvContent(fs.readFileSync(envPath, "utf8"));
    for (const [key, value] of Object.entries(parsed)) {
      if (process.env[key] === undefined || process.env[key] === "") {
        process.env[key] = value;
      }
    }
    return envPath;
  }

  return null;
}
