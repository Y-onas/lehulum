/**
 * Thin wrapper around the shared taxonomy seeder.
 * Prefer: npx tsx server/seed-taxonomy.ts
 */
import { seedTopicsAndLocations } from './src/db/seeds/seed-topics-locations.js';
import { pool } from './src/config/database.js';

console.log('🌱 Starting taxonomy seed...\n');

seedTopicsAndLocations()
  .then(() => {
    console.log('\n✨ All done!');
    console.log('\n📋 Next steps:');
    console.log('   1. Visit http://localhost:5173/admin/topics');
    console.log('   2. Visit http://localhost:5173/admin/locations');
    console.log('   3. Create stories using these topics and locations!\n');
  })
  .catch((error) => {
    console.error('\n💥 Seeding failed:', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await pool.end();
    process.exit(process.exitCode ?? 0);
  });
