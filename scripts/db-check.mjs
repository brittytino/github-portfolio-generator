import { connect } from "./db-client.mjs";

// Newest column of each table, so an outdated schema is caught as well as a missing one.
const required = [
  "users.testimonials",
  "portfolios.settings",
  "projects.sort_order",
  "portfolio_views.country",
  "messages.is_read"
];

try {
  const db = await connect();
  const rows = await db.query(
    "select table_name, column_name from information_schema.columns where table_schema = 'public'"
  );
  await db.close();

  const existing = new Set(rows.map((row) => `${row.table_name}.${row.column_name}`));
  const missing = required.filter((column) => !existing.has(column));

  if (missing.length > 0) {
    console.error("Schema is missing or out of date:", missing.join(", "));
    console.error("Run npm run db:setup to create or upgrade it.");
    process.exit(1);
  }

  console.log("Schema check passed.");
} catch (error) {
  console.error("Database check failed", error);
  process.exit(1);
}
