import { pool } from '../../config/database.js';
import { nanoid } from 'nanoid';
import { logger } from '../../config/logger.js';

/**
 * Seed sample stories for testing
 * Run with: npx tsx server/src/db/seeds/seed-sample-stories.ts
 */

export async function seedSampleStories() {
  logger.info('Seeding sample stories...');

  try {
    // Get or create a test admin user
    let adminUser = await pool.query(
      'SELECT id FROM admin_users WHERE email = $1',
      ['admin@lehlaam.org']
    );

    if (adminUser.rows.length === 0) {
      logger.info('No admin user found, skipping story seeding');
      return;
    }

    const adminId = adminUser.rows[0].id;

    // Get story types
    const typesRes = await pool.query('SELECT id, slug FROM story_types');
    const patientType = typesRes.rows.find(t => t.slug === 'patient-story')?.id;
    const outreachType = typesRes.rows.find(t => t.slug === 'outreach-report')?.id;

    // Get a location (if exists)
    const locationsRes = await pool.query('SELECT id FROM locations LIMIT 1');
    const locationId = locationsRes.rows[0]?.id;

    // Get topics (if exist)
    const topicsRes = await pool.query('SELECT id FROM topics LIMIT 3');
    const topicIds = topicsRes.rows.map(t => t.id);

    // Sample Story 1: Featured Patient Story
    const story1Id = nanoid();
    await pool.query(`
      INSERT INTO stories (
        id, title, slug, excerpt, story_type_id, location_id,
        author_name, author_role, published_date, read_time_minutes,
        is_featured, status, patient_consent_confirmed,
        created_by, updated_by
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15)
    `, [
      story1Id,
      'A Hearing Test That Changed Everything in Hawassa',
      'hearing-test-changed-everything-hawassa',
      'How a simple audiometry screening opened a path to hearing restoration for a young patient in southern Ethiopia.',
      patientType,
      locationId,
      'Dr. Selam Tadesse',
      'ENT Specialist',
      new Date(),
      8,
      true, // featured
      'published',
      true,
      adminId,
      adminId
    ]);

    // Add content blocks for story 1
    const blocks1 = [
      {
        type: 'intro_paragraph',
        data: {
          content: 'In the bustling town of Hawassa, a routine hearing screening became a life-changing moment for 7-year-old Abel and his family.'
        }
      },
      {
        type: 'paragraph',
        data: {
          content: 'Abel had struggled in school for years. His teachers thought he wasn\'t paying attention, but the truth was far different—he simply couldn\'t hear them. When our mobile ENT clinic visited his community, everything changed.'
        }
      },
      {
        type: 'quote',
        data: {
          content: 'We never knew it was fixable. We thought he was just born this way.',
          author: 'Abel\'s mother'
        }
      },
      {
        type: 'paragraph',
        data: {
          content: 'The audiometry test revealed moderate hearing loss in both ears. With proper intervention, Abel would be able to hear clearly for the first time in his life. Our team immediately began the process of fitting him for hearing aids and connecting his family with ongoing care.'
        }
      }
    ];

    for (let i = 0; i < blocks1.length; i++) {
      await pool.query(
        'INSERT INTO story_blocks (id, story_id, type, sort_order, data) VALUES ($1, $2, $3, $4, $5)',
        [nanoid(), story1Id, blocks1[i].type, i, JSON.stringify(blocks1[i].data)]
      );
    }

    // Add impact stats for story 1
    const stats1 = [
      { number: '280', label: 'Patients screened' },
      { number: '34', label: 'Referrals made' },
      { number: '18', label: 'Hearing aids planned' }
    ];

    for (let i = 0; i < stats1.length; i++) {
      await pool.query(
        'INSERT INTO story_impact_stats (id, story_id, number, label, sort_order) VALUES ($1, $2, $3, $4, $5)',
        [nanoid(), story1Id, stats1[i].number, stats1[i].label, i]
      );
    }

    // Add topics
    if (topicIds.length > 0) {
      await pool.query(
        'INSERT INTO story_topics (story_id, topic_id) VALUES ($1, $2)',
        [story1Id, topicIds[0]]
      );
    }

    logger.info('✓ Created featured patient story');

    // Sample Story 2: Outreach Report
    const story2Id = nanoid();
    await pool.query(`
      INSERT INTO stories (
        id, title, slug, excerpt, story_type_id, location_id,
        author_name, author_role, published_date, read_time_minutes,
        is_featured, status, patient_consent_confirmed,
        created_by, updated_by
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15)
    `, [
      story2Id,
      'Mobile ENT Clinic Reaches Lake Region Communities',
      'mobile-ent-clinic-lake-region',
      'Three-day outreach program provides essential ear, nose, and throat care to underserved communities around Lake region.',
      outreachType,
      locationId,
      'Dr. Michael Tesfaye',
      'Program Director',
      new Date(Date.now() - 7 * 24 * 60 * 60 * 1000), // 7 days ago
      5,
      false,
      'published',
      false,
      adminId,
      adminId
    ]);

    // Add content blocks for story 2
    const blocks2 = [
      {
        type: 'paragraph',
        data: {
          content: 'Our mobile ENT clinic completed a successful three-day mission to communities around the Lake region, providing free screenings and consultations to over 300 patients.'
        }
      },
      {
        type: 'impact_numbers',
        data: {
          stats: [
            { number: '312', label: 'Total patients' },
            { number: '45', label: 'Children screened' },
            { number: '28', label: 'Referrals' }
          ]
        }
      }
    ];

    for (let i = 0; i < blocks2.length; i++) {
      await pool.query(
        'INSERT INTO story_blocks (id, story_id, type, sort_order, data) VALUES ($1, $2, $3, $4, $5)',
        [nanoid(), story2Id, blocks2[i].type, i, JSON.stringify(blocks2[i].data)]
      );
    }

    logger.info('✓ Created outreach report story');

    // Sample Story 3: Draft Story
    const story3Id = nanoid();
    await pool.query(`
      INSERT INTO stories (
        id, title, slug, excerpt, story_type_id,
        author_name, read_time_minutes,
        is_featured, status, patient_consent_confirmed,
        created_by, updated_by
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
    `, [
      story3Id,
      'Training Communities to Protect Their Hearing',
      'training-communities-protect-hearing',
      'How community health workers are becoming champions for hearing health in their villages.',
      patientType,
      'Sarah Johnson',
      6,
      false,
      'draft', // Draft status
      false,
      adminId,
      adminId
    ]);

    logger.info('✓ Created draft story');

    logger.info('✅ Sample stories seeded successfully!');
    logger.info('Stories created:');
    logger.info('  1. Featured patient story (published)');
    logger.info('  2. Outreach report (published)');
    logger.info('  3. Draft story (not visible to public)');

  } catch (error) {
    logger.error('Error seeding sample stories:', error);
    throw error;
  }
}

// Run if called directly
if (import.meta.url === `file://${process.argv[1]}`) {
  seedSampleStories()
    .then(() => {
      logger.info('Done');
      process.exit(0);
    })
    .catch((error) => {
      logger.error('Failed:', error);
      process.exit(1);
    });
}
