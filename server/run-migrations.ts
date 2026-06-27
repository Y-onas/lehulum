import { config } from 'dotenv';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

config({ path: join(__dirname, '../.env') });

async function main() {
  const { runMigrations } = await import('./src/db/migrate.js');
  await runMigrations();
  const { pool } = await import('./src/config/database.js');
  await pool.end();
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
