/** Collector configuration, read from the environment. */
export interface CollectorConfig {
  databaseUrl: string;
  port: number;
  host: string;
  /** Allowed CORS origins (comma-separated in CORS_ORIGINS). Empty = CORS disabled. */
  corsOrigins: string[];
  /** Store ingested events (PULSE_INGEST_ENABLED). false = accept and drop. Default true. */
  ingestEnabled: boolean;
}

/** Parse a comma-separated origin list; trims blanks. "*" is a valid single entry (allow any). */
function parseOrigins(raw: string | undefined): string[] {
  if (!raw) return [];
  return raw
    .split(",")
    .map((o) => o.trim())
    .filter((o) => o.length > 0);
}

function required(name: string, env: NodeJS.ProcessEnv): string {
  const value = env[name];
  if (!value) throw new Error(`missing required env var: ${name}`);
  return value;
}

/** Parse a port env var, failing loudly on a non-numeric or out-of-range value. */
function parsePort(name: string, raw: string | undefined, fallback: number): number {
  if (raw === undefined) return fallback;
  const port = Number.parseInt(raw, 10);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error(`${name} must be a port in 1-65535, got: ${raw}`);
  }
  return port;
}

/** Parse a true/false env var, failing loudly on anything else. Unset or empty = fallback. */
function parseBool(name: string, raw: string | undefined, fallback: boolean): boolean {
  const value = raw?.trim().toLowerCase();
  if (!value) return fallback;
  if (value === "true") return true;
  if (value === "false") return false;
  throw new Error(`${name} must be true or false, got: ${raw}`);
}

export function loadConfig(env: NodeJS.ProcessEnv = process.env): CollectorConfig {
  return {
    databaseUrl: required("DATABASE_URL", env),
    port: parsePort("COLLECTOR_PORT", env.COLLECTOR_PORT, 8080),
    host: env.COLLECTOR_HOST ?? "0.0.0.0",
    corsOrigins: parseOrigins(env.CORS_ORIGINS),
    ingestEnabled: parseBool("PULSE_INGEST_ENABLED", env.PULSE_INGEST_ENABLED, true),
  };
}
