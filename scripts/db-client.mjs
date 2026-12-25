import path from "node:path";
import { fileURLToPath } from "node:url";

import { neon } from "@neondatabase/serverless";
import dotenv from "dotenv";
import pg from "pg";

export const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

dotenv.config({ path: path.join(rootDir, ".env.local"), quiet: true });
dotenv.config({ path: path.join(rootDir, ".env"), quiet: true });

/** Neon URLs use Neon's HTTP driver; every other URL uses a normal Postgres connection. */
export async function connect() {
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) {
    console.error("DATABASE_URL is missing. Add it to .env.local or .env.");
    process.exit(1);
  }

  if (new URL(databaseUrl).hostname.endsWith(".neon.tech")) {
    const sql = neon(databaseUrl);
    return { query: (text) => sql(text), close: async () => {} };
  }

  const client = new pg.Client({ connectionString: databaseUrl });
  await client.connect();
  return {
    query: async (text) => (await client.query(text)).rows,
    close: () => client.end()
  };
}
