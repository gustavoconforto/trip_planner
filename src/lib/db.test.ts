// @vitest-environment node
import { afterEach, expect, test, vi } from "vitest";
import { sql } from "drizzle-orm";

afterEach(() => {
  vi.unstubAllEnvs();
  vi.resetModules();
});

test("queries the database in TURSO_DATABASE_URL", async () => {
  vi.stubEnv("TURSO_DATABASE_URL", ":memory:");
  const { db } = await import("./db");
  expect(await db.all(sql`select 1 as ok`)).toEqual([{ ok: 1 }]);
});

test("fails fast when TURSO_DATABASE_URL is missing", async () => {
  vi.stubEnv("TURSO_DATABASE_URL", "");
  await expect(import("./db")).rejects.toThrow("TURSO_DATABASE_URL is not set");
});
