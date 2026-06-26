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
    
    console.log('3️⃣ Checking schema tables...');

    const schemaChecks = [
      {
        name: 'stories',
        query: 'SELECT COUNT(*) as count FROM stories WHERE deleted_at IS NULL',
      },
      {
        name: 'topics',
        query: 'SELECT COUNT(*) as count FROM topics',
      },
      {
        name: 'locations',
        query: 'SELECT COUNT(*) as count FROM locations',
      },
    ];

    const missingTables: string[] = [];

    for (const check of schemaChecks) {
      try {
        const tableResult = await client.query(check.query);
        console.log(`✅ ${check.name} table accessible`);
        console.log(`   ${check.name}:`, tableResult.rows[0].count);
      } catch (tableError: any) {
        if (tableError.code === '42P01') {
          missingTables.push(check.name);
          console.log(`⚠️  ${check.name} table not found`);
        } else {
          throw tableError;
        }
      }
    }

    console.log('');

    if (missingTables.length > 0) {
      console.log('⚠️  Schema not initialized');
      console.log(`   Missing tables: ${missingTables.join(', ')}`);
      console.log('   Run migrations to create the required schema.\n');
    }

    console.log('🎉 Database connection successful!');
    if (missingTables.length === 0) {
      console.log('   Schema checks passed.\n');
    } else {
      console.log('   Connectivity is OK, but some tables are missing.\n');
    }
    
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
    } else if (error.code === '42P01') {
      console.error('💡 Issue: Required table does not exist');
      console.error('   The database is reachable, but the schema has not been migrated yet.\n');
      console.error('   Solution: Run database migrations\n');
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
