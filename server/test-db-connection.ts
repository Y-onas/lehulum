#!/usr/bin/env node
/**
 * Test Database Connection
 * 
 * Quick script to verify database connectivity and diagnose issues
 */

import { pool } from './src/config/database.js';

async function testConnection() {
  console.log('🔍 Testing database connection...\n');
  
  let client;
  try {
    console.log('1️⃣ Acquiring connection from pool...');
    client = await pool.connect();
    console.log('✅ Connection acquired successfully\n');
    
    console.log('2️⃣ Testing simple query...');
    const result = await client.query('SELECT NOW() as current_time, version() as pg_version');
    console.log('✅ Query successful');
    console.log('   Server time:', result.rows[0].current_time);
    console.log('   PostgreSQL:', result.rows[0].pg_version.split(',')[0]);
    console.log('');
    
    console.log('3️⃣ Checking stories table...');
    const storiesCheck = await client.query(`
      SELECT COUNT(*) as count FROM stories WHERE deleted_at IS NULL
    `);
    console.log('✅ Stories table accessible');
    console.log('   Active stories:', storiesCheck.rows[0].count);
    console.log('');
    
    console.log('4️⃣ Checking topics table...');
    const topicsCheck = await client.query('SELECT COUNT(*) as count FROM topics');
    console.log('✅ Topics table accessible');
    console.log('   Topics:', topicsCheck.rows[0].count);
    console.log('');
    
    console.log('5️⃣ Checking locations table...');
    const locationsCheck = await client.query('SELECT COUNT(*) as count FROM locations');
    console.log('✅ Locations table accessible');
    console.log('   Locations:', locationsCheck.rows[0].count);
    console.log('');
    
    console.log('🎉 All database checks passed!');
    console.log('   Your database connection is working correctly.\n');
    
  } catch (error: any) {
    console.error('❌ Database connection failed!\n');
    
    if (error.message?.includes('Connection terminated')) {
      console.error('💡 Issue: Connection terminated unexpectedly');
      console.error('   This usually means you\'re using the pooler connection (-pooler)');
      console.error('   for a traditional Node.js server.\n');
      console.error('   Solution: Switch to direct connection');
      console.error('   See: FIX_DATABASE_CONNECTION.md for instructions\n');
    } else if (error.message?.includes('timeout')) {
      console.error('💡 Issue: Connection timeout');
      console.error('   The database might be suspended or network is slow.\n');
      console.error('   Solution: Check Neon dashboard for compute status\n');
    } else if (error.message?.includes('authentication')) {
      console.error('💡 Issue: Authentication failed');
      console.error('   Your DATABASE_URL credentials might be invalid.\n');
      console.error('   Solution: Get fresh connection string from Neon dashboard\n');
    } else {
      console.error('💡 Error details:', error.message);
    }
    
    console.error('\nFull error:', error);
    process.exit(1);
    
  } finally {
    if (client) {
      client.release();
      console.log('🔌 Connection released back to pool');
    }
    
    await pool.end();
    console.log('🔚 Pool closed\n');
    process.exit(0);
  }
}

console.log('═══════════════════════════════════════════════════');
console.log('   DATABASE CONNECTION TEST');
console.log('═══════════════════════════════════════════════════\n');

testConnection();
