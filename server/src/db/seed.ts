import { config } from 'dotenv';
import { seedRolesAndPermissions } from './seeds/seed-roles-permissions.js';
import { logger } from '../config/logger.js';

// Load environment variables from .env
config({ path: '.env' });

async function runSeeds() {
  logger.info('Starting database seeding...');
  
  try {
    await seedRolesAndPermissions();
    logger.info('✓ All seeds completed successfully');
    process.exit(0);
  } catch (error) {
    logger.error('Seeding failed:', error);
    console.error(error);
    process.exit(1);
  }
}

// Run seeds
runSeeds();
