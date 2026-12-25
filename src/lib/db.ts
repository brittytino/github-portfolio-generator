import { neon } from "@neondatabase/serverless";
import { Pool } from "pg";

type QueryFn = (text: string, values: unknown[]) => Promise<unknown[]>;

/** Newest column of each table: catches an outdated schema as well as a missing one. */
const REQUIRED_COLUMNS = [
  "users.testimonials",
  "portfolios.settings",
  "projects.sort_order",
  "portfolio_views.country",
  "messages.is_read"
] as const;

const globalDb = globalThis as typeof globalThis & { __playfolioQuery?: QueryFn };
let schemaCheckPromise: Promise<void> | null = null;

export function isNeonUrl(databaseUrl: string) {
  try {
    return new URL(databaseUrl).hostname.endsWith(".neon.tech");
  } catch {
    return false;
  }
}

/** Neon's HTTP driver for Neon URLs, a pooled connection for any other Postgres. */
function getQuery(): QueryFn {
  if (globalDb.__playfolioQuery) {
    return globalDb.__playfolioQuery;
  }

  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) {
    throw new Error(
      "DATABASE_URL is not configured. Add it to .env.local or your deployment environment."
    );
  }

  let query: QueryFn;
  if (isNeonUrl(databaseUrl)) {
    const client = neon(databaseUrl);
    query = async (text, values) => (await client(text, values as never[])) as unknown[];
  } else {
    const pool = new Pool({ connectionString: databaseUrl, max: 5 });
    // An idle connection dropping must not crash the process.
    pool.on("error", (error) => console.error("[db] Idle connection error", error));
    query = async (text, values) => (await pool.query(text, values)).rows;
  }

  globalDb.__playfolioQuery = query;
  return query;
}

async function validateSchema() {
  const rows = (await getQuery()(
    "select table_name, column_name from information_schema.columns where table_schema = 'public'",
    []
  )) as Array<{ table_name: string; column_name: string }>;

  const existing = new Set(rows.map((row) => `${row.table_name}.${row.column_name}`));
  const missing = REQUIRED_COLUMNS.filter((column) => !existing.has(column));

  if (missing.length > 0) {
    throw new Error(
      `Database schema is missing or out of date (${missing.join(", ")}). Run \`npm run db:setup\`.`
    );
  }
}

export async function ensureSchemaReady() {
  if (process.env.SKIP_DB_SCHEMA_CHECK === "true") {
    return;
  }

  if (!schemaCheckPromise) {
    schemaCheckPromise = validateSchema().catch((error) => {
      schemaCheckPromise = null;
      throw error;
    });
  }

  await schemaCheckPromise;
}

/** Tagged template: every interpolation becomes a bound parameter. */
export async function sql<T = Record<string, unknown>>(
  strings: TemplateStringsArray,
  ...values: unknown[]
) {
  await ensureSchemaReady();
  const text = strings.reduce((acc, part, index) => `${acc}$${index}${part}`);
  return (await getQuery()(text, values)) as T[];
}
