/**
 * Local-only Postgres for development — no Docker, no cloud.
 * Downloads/uses embedded Postgres binaries, data lives in .local-db/
 * (gitignored). Keep this running in its own terminal:
 *
 *   npm run db:local
 *
 * Connection: postgresql://postgres:postgres@127.0.0.1:5433/app_db
 */
import EmbeddedPostgres from "embedded-postgres";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const databaseDir = path.join(root, ".local-db");
const alreadyInitialised = fs.existsSync(path.join(databaseDir, "PG_VERSION"));

const pg = new EmbeddedPostgres({
  databaseDir,
  user: "postgres",
  password: "postgres",
  port: 5433,
  persistent: true,
  // Postgres refuses to run as root (some Linux/CI boxes); on a normal
  // Mac this stays off.
  createPostgresUser:
    typeof process.getuid === "function" && process.getuid() === 0,
});

if (!alreadyInitialised) {
  console.log("Pehli baar local database ban raha hai…");
  await pg.initialise();
}
await pg.start();
try {
  await pg.createDatabase("app_db");
  console.log("app_db database ban gaya.");
} catch {
  // Already exists — fine.
}
console.log("✅ Local Postgres chal raha hai: postgresql://postgres:postgres@127.0.0.1:5433/app_db");
console.log("Band karne ke liye Ctrl+C dabao. Data .local-db/ me safe rahega.");

async function shutdown() {
  console.log("\nLocal Postgres band ho raha hai…");
  await pg.stop().catch(() => {});
  process.exit(0);
}
process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
