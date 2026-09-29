import { expect, test } from "vitest";
import { loadConfig } from "./config.js";

const base = { DATABASE_URL: "postgres://x" };

test("ingest is enabled when PULSE_INGEST_ENABLED is unset or empty", () => {
  expect(loadConfig(base as NodeJS.ProcessEnv).ingestEnabled).toBe(true);
  expect(loadConfig({ ...base, PULSE_INGEST_ENABLED: "" } as NodeJS.ProcessEnv).ingestEnabled).toBe(
    true,
  );
});

test("parses PULSE_INGEST_ENABLED true/false, case- and whitespace-insensitive", () => {
  const load = (v: string) =>
    loadConfig({ ...base, PULSE_INGEST_ENABLED: v } as NodeJS.ProcessEnv).ingestEnabled;
  expect(load("true")).toBe(true);
  expect(load("false")).toBe(false);
  expect(load(" FALSE\n")).toBe(false);
});

test("rejects any other PULSE_INGEST_ENABLED value", () => {
  expect(() => loadConfig({ ...base, PULSE_INGEST_ENABLED: "no" } as NodeJS.ProcessEnv)).toThrow(
    /PULSE_INGEST_ENABLED/,
  );
});
