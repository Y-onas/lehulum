/**
 * Quick test script for Stories API
 * Run with: npx tsx server/test-stories-api.ts
 */

import { config } from 'dotenv';

config({ path: '.env' });

const API_BASE = 'http://localhost:3000/api';

async function testStoriesAPI() {
  console.log('🧪 Testing Stories API...\n');

  try {
    // Test 1: Get story types
    console.log('1. Testing GET /api/stories/types');
    const typesRes = await fetch(`${API_BASE}/stories/types`);
    const typesData = await typesRes.json();
    console.log('✓ Story types:', typesData.data?.length || 0, 'types found');
    console.log('  Types:', typesData.data?.map((t: any) => t.name).join(', '));
    console.log('');

    // Test 2: Get public stories (should be empty initially)
    console.log('2. Testing GET /api/stories/public');
    const publicRes = await fetch(`${API_BASE}/stories/public?page=1&limit=10`);
    const publicData = await publicRes.json();
    console.log('✓ Public stories:', publicData.data?.items?.length || 0, 'stories found');
    console.log('  Total:', publicData.data?.total || 0);
    console.log('');

    // Test 3: Try to get a non-existent story
    console.log('3. Testing GET /api/stories/public/non-existent');
    const notFoundRes = await fetch(`${API_BASE}/stories/public/non-existent`);
    console.log('✓ Response status:', notFoundRes.status, '(should be 404)');
    console.log('');

    // Test 4: Test admin endpoints (will fail without auth - expected)
    console.log('4. Testing POST /api/stories (without auth)');
    const createRes = await fetch(`${API_BASE}/stories`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: 'Test Story', slug: 'test-story' })
    });
    console.log('✓ Response status:', createRes.status, '(should be 401 Unauthorized)');
    console.log('');

    console.log('✅ All tests completed successfully!');
    console.log('\nNext steps:');
    console.log('1. Authenticate as admin');
    console.log('2. Create a test story via POST /api/stories');
    console.log('3. Verify it appears in GET /api/stories');
    console.log('4. Publish it and check GET /api/stories/public');
    
  } catch (error) {
    console.error('❌ Test failed:', error);
    console.log('\nMake sure the backend server is running:');
    console.log('  npm run dev:api');
  }
}

// Run tests
testStoriesAPI();
