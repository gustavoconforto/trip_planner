import { drizzle } from "drizzle-orm/libsql";

const url = process.env.TURSO_DATABASE_URL;
if (!url) throw new Error("TURSO_DATABASE_URL is not set");

/** Drizzle client for the Turso/libSQL database in `TURSO_DATABASE_URL` (a `file:` URL locally). */
export const db = drizzle({
  connection: { url, authToken: process.env.TURSO_AUTH_TOKEN },
});
