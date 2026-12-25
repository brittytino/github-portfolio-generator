import fs from "node:fs";
import path from "node:path";

import { connect, rootDir } from "./db-client.mjs";

const schemaText = fs.readFileSync(path.join(rootDir, "db", "schema.sql"), "utf8");
const statements = schemaText
  .replace(/^\s*--.*$/gm, "")
  .split(";")
  .map((statement) => statement.trim())
  .filter(Boolean);

try {
  const db = await connect();
  for (const statement of statements) {
    await db.query(statement);
  }
  await db.close();

  console.log(`Database setup completed successfully (${statements.length} statements).`);
  console.log("Run npm run db:check to verify the schema.");
} catch (error) {
  console.error("Failed to apply db/schema.sql", error);
  process.exit(1);
}
