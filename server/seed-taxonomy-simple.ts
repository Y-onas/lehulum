import pg from 'pg';
const { Pool } = pg;

// Simple direct database connection for seeding
const pool = new Pool({
  connectionString: process.env.DATABASE_URL || 'postgresql://postgres:postgres@localhost:5432/ent_nonprofit',
});

async function query(sql: string, params: any[] = []) {
  const client = await pool.connect();
  try {
    const result = await client.query(sql, params);
    return result.rows;
  } finally {
    client.release();
  }
}

async function seedTopicsAndLocations() {
  console.log('🌱 Seeding topics and locations...\n');

  try {
    // Seed Topics
    const topics = [
      {
        id: 'topic-hearing-loss',
        name: 'Hearing Loss',
        slug: 'hearing-loss',
        description: 'Stories and information about hearing impairment and restoration',
        color: '#10B981', // Green
      },
      {
        id: 'topic-outreach',
        name: 'Outreach',
        slug: 'outreach',
        description: 'Mobile clinics and community outreach programs',
        color: '#3B82F6', // Blue
      },
      {
        id: 'topic-patient-success',
        name: 'Patient Success',
        slug: 'patient-success',
        description: 'Successful treatment outcomes and patient testimonials',
        color: '#F59E0B', // Amber
      },
      {
        id: 'topic-ear-infections',
        name: 'Ear Infections',
        slug: 'ear-infections',
        description: 'Prevention and treatment of ear infections',
        color: '#EF4444', // Red
      },
      {
        id: 'topic-surgery',
        name: 'Surgery',
        slug: 'surgery',
        description: 'ENT surgical procedures and outcomes',
        color: '#8B5CF6', // Purple
      },
      {
        id: 'topic-hearing-aids',
        name: 'Hearing Aids',
        slug: 'hearing-aids',
        description: 'Hearing aid distribution and fitting programs',
        color: '#06B6D4', // Cyan
      },
      {
        id: 'topic-education',
        name: 'Education',
        slug: 'education',
        description: 'Training programs and educational initiatives',
        color: '#EC4899', // Pink
      },
      {
        id: 'topic-prevention',
        name: 'Prevention',
        slug: 'prevention',
        description: 'Preventive care and awareness programs',
        color: '#14B8A6', // Teal
      },
    ];

    console.log('📌 Inserting topics...');
    for (const topic of topics) {
      await query(
        `INSERT INTO topics (id, name, slug, description, color, created_at, updated_at)
         VALUES ($1, $2, $3, $4, $5, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
         ON CONFLICT (slug) DO UPDATE SET
           name = EXCLUDED.name,
           description = EXCLUDED.description,
           color = EXCLUDED.color,
           updated_at = CURRENT_TIMESTAMP`,
        [topic.id, topic.name, topic.slug, topic.description, topic.color]
      );
      console.log(`  ✓ ${topic.name}`);
    }

    // Seed Locations
    const locations = [
      {
        id: 'loc-addis-ababa',
        name: 'Addis Ababa',
        slug: 'addis-ababa',
        region: 'Central Ethiopia',
        description: 'Capital city and main ENT clinic location',
        latitude: 9.0320,
        longitude: 38.7469,
        featured: true,
      },
      {
        id: 'loc-hawassa',
        name: 'Hawassa',
        slug: 'hawassa',
        region: 'Southern Ethiopia',
        description: 'Regional clinic in southern Ethiopia',
        latitude: 7.0625,
        longitude: 38.4692,
        featured: true,
      },
      {
        id: 'loc-dire-dawa',
        name: 'Dire Dawa',
        slug: 'dire-dawa',
        region: 'Eastern Ethiopia',
        description: 'Outreach location in eastern Ethiopia',
        latitude: 9.5930,
        longitude: 41.8550,
        featured: false,
      },
      {
        id: 'loc-mekelle',
        name: 'Mekelle',
        slug: 'mekelle',
        region: 'Northern Ethiopia (Tigray)',
        description: 'Regional clinic in northern Ethiopia',
        latitude: 13.4967,
        longitude: 39.4753,
        featured: true,
      },
      {
        id: 'loc-bahir-dar',
        name: 'Bahir Dar',
        slug: 'bahir-dar',
        region: 'Northwestern Ethiopia',
        description: 'Clinic near Lake Tana',
        latitude: 11.5742,
        longitude: 37.3615,
        featured: false,
      },
      {
        id: 'loc-jimma',
        name: 'Jimma',
        slug: 'jimma',
        region: 'Southwestern Ethiopia',
        description: 'Outreach and mobile clinic location',
        latitude: 7.6733,
        longitude: 36.8346,
        featured: false,
      },
      {
        id: 'loc-gondar',
        name: 'Gondar',
        slug: 'gondar',
        region: 'Northern Ethiopia',
        description: 'Historic city with regular outreach programs',
        latitude: 12.6090,
        longitude: 37.4473,
        featured: false,
      },
      {
        id: 'loc-arba-minch',
        name: 'Arba Minch',
        slug: 'arba-minch',
        region: 'Southern Ethiopia',
        description: 'Mobile clinic serving remote southern communities',
        latitude: 6.0333,
        longitude: 37.5500,
        featured: false,
      },
      {
        id: 'loc-dessie',
        name: 'Dessie',
        slug: 'dessie',
        region: 'North Central Ethiopia',
        description: 'Outreach location in Amhara region',
        latitude: 11.1333,
        longitude: 39.6333,
        featured: false,
      },
      {
        id: 'loc-adama',
        name: 'Adama (Nazret)',
        slug: 'adama',
        region: 'Central Ethiopia',
        description: 'Regional clinic east of Addis Ababa',
        latitude: 8.5400,
        longitude: 39.2700,
        featured: false,
      },
    ];

    console.log('\n📍 Inserting locations...');
    for (const location of locations) {
      await query(
        `INSERT INTO locations (id, name, slug, region, description, latitude, longitude, featured, created_at, updated_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
         ON CONFLICT (slug) DO UPDATE SET
           name = EXCLUDED.name,
           region = EXCLUDED.region,
           description = EXCLUDED.description,
           latitude = EXCLUDED.latitude,
           longitude = EXCLUDED.longitude,
           featured = EXCLUDED.featured,
           updated_at = CURRENT_TIMESTAMP`,
        [
          location.id,
          location.name,
          location.slug,
          location.region,
          location.description,
          location.latitude,
          location.longitude,
          location.featured,
        ]
      );
      console.log(`  ✓ ${location.name}${location.featured ? ' ⭐' : ''}`);
    }

    console.log('\n✅ Topics and locations seeded successfully!');
    console.log(`   📌 ${topics.length} topics created`);
    console.log(`   📍 ${locations.length} locations created`);
    console.log(`   ⭐ ${locations.filter(l => l.featured).length} featured locations`);

  } catch (error) {
    console.error('❌ Error seeding topics and locations:', error);
    throw error;
  } finally {
    await pool.end();
  }
}

// Run
console.log('🌱 Starting taxonomy seed...\n');

seedTopicsAndLocations()
  .then(() => {
    console.log('\n✨ All done!');
    console.log('\n📋 Next steps:');
    console.log('   1. Visit http://localhost:5173/admin/topics');
    console.log('   2. Visit http://localhost:5173/admin/locations');
    console.log('   3. Create stories using these topics and locations!\n');
    process.exit(0);
  })
  .catch((error) => {
    console.error('\n💥 Seeding failed:', error);
    process.exit(1);
  });
