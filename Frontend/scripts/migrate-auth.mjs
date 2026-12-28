import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";
import { Client } from "pg";

const here = dirname(fileURLToPath(import.meta.url));
const sqlPath = resolve(here, "migrations", "0001-better-auth.sql");

if (!process.env.DATABASE_URL) {
  console.error("DATABASE_URL is not configured. Add it to Frontend/.env.local.");
  process.exit(1);
}

const sql = await readFile(sqlPath, "utf8");
const client = new Client({ connectionString: process.env.DATABASE_URL });

try {
  await client.connect();
  await client.query("BEGIN");
  await client.query(sql);
  await client.query("COMMIT");
  console.log("Better Auth migration applied.");
} catch (error) {
  await client.query("ROLLBACK").catch(() => {});
  console.error("Better Auth migration failed:", error instanceof Error ? error.message : error);
  process.exitCode = 1;
} finally {
  await client.end();
}
