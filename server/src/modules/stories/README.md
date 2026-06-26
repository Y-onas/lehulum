# Stories Module

Complete CRUD operations for managing patient stories and reports.

## Features

- **Full CRUD Operations**: Create, Read, Update, Delete stories
- **Soft Delete**: Stories moved to trash can be restored
- **Story Types**: Patient Story, Outreach Report, Impact Story, Team Story
- **Rich Content Blocks**: Paragraph, Quote, Image, Video, Impact Numbers, Donation CTA, Campaign Box
- **Impact Statistics**: Track and display impact metrics
- **Featured Stories**: Highlight important stories
- **Topics & Locations**: Categorize stories by topic and location
- **Author Management**: Link stories to team members or custom authors
- **Status Workflow**: Draft → Published → Scheduled → Archived
- **Patient Consent**: Track consent confirmation
- **SEO Optimization**: SEO title and description fields
- **Duplicate Stories**: Clone existing stories
- **Advanced Filtering**: Filter by type, location, topic, status, featured
- **Search**: Full-text search across title, excerpt, and author

## Database Schema

### Main Tables

1. **story_types** - Story categories (Patient Story, Outreach Report, etc.)
2. **stories** - Main story content and metadata
3. **story_topics** - Many-to-many relationship between stories and topics
4. **story_blocks** - Rich content blocks for story body
5. **story_impact_stats** - Impact statistics (numbers + labels)

## API Endpoints

### Public Endpoints

```
GET    /api/stories/public              - List published stories
GET    /api/stories/public/:slug        - Get published story by slug
GET    /api/stories/types               - Get story types
```

### Admin Endpoints (Authentication Required)

```
GET    /api/stories                     - List all stories (with filters)
GET    /api/stories/:id                 - Get story by ID
POST   /api/stories                     - Create new story
PUT    /api/stories/:id                 - Update story
POST   /api/stories/:id/duplicate       - Duplicate story
DELETE /api/stories/:id                 - Soft delete (move to trash)
POST   /api/stories/:id/restore         - Restore from trash
DELETE /api/stories/:id/permanent       - Permanently delete
```

## Story Status Flow

```
draft → published → archived
  ↓         ↓          ↓
scheduled   ↓          ↓
  ↓         ↓          ↓
  └─────────┴──────────┴→ deleted (trash)
```

## Content Block Types

1. **paragraph** - Standard paragraph text
2. **intro_paragraph** - Introduction/lead paragraph
3. **quote** - Pull quote with optional author
4. **image** - Image with caption and credit
5. **video** - Embedded video (YouTube or TikTok) with optional caption
6. **impact_numbers** - Statistics display
7. **donation_cta** - Call-to-action for donations
8. **campaign_box** - Link to related campaign

## Query Parameters

### List Stories

- `page` - Page number (default: 1)
- `limit` - Items per page (default: 20, max: 100)
- `status` - Filter by status (draft, published, scheduled, archived, deleted, all)
- `storyTypeId` - Filter by story type
- `locationId` - Filter by location
- `topicId` - Filter by topic
- `isFeatured` - Filter featured stories (true/false)
- `search` - Search in title, excerpt, author
- `sortBy` - Sort field (publishedDate, createdAt, updatedAt, title)
- `sortOrder` - Sort direction (asc, desc)
- `includeDeleted` - Include deleted stories (true/false)

## Example Request

### Create Story

```json
POST /api/stories
{
  "title": "A Hearing Test That Changed Everything in Hawassa",
  "slug": "hearing-test-changed-everything-hawassa",
  "excerpt": "How a simple audiometry screening opened a path to hearing restoration for a young patient in southern Ethiopia.",
  "storyTypeId": "type_patient",
  "locationId": "loc_hawassa",
  "authorName": "Dr. Selam Tadesse",
  "authorRole": "ENT Specialist",
  "publishedDate": "2026-06-19T00:00:00Z",
  "readTimeMinutes": 8,
  "heroImageId": "media_hero_123",
  "cardImageId": "media_card_456",
  "isFeatured": true,
  "status": "published",
  "patientConsentConfirmed": true,
  "topicIds": ["topic_hearing_loss", "topic_outreach"],
  "contentBlocks": [
    {
      "type": "intro_paragraph",
      "content": "In the bustling town of Hawassa..."
    },
    {
      "type": "quote",
      "content": "We never knew it was fixable. We thought he was just born this way.",
      "author": "Patient's mother"
    },
    {
      "type": "image",
      "imageId": "media_child_headphones",
      "caption": "Young patient during audiometry screening"
    },
    {
      "type": "impact_numbers",
      "stats": [
        { "number": "280", "label": "Patients screened" },
        { "number": "34", "label": "Referrals made" },
        { "number": "18", "label": "Hearing aids planned" }
      ]
    },
    {
      "type": "donation_cta",
      "heading": "Help us reach more children",
      "description": "Your support enables us to provide life-changing hearing care",
      "buttonText": "Donate Now"
    }
  ],
  "impactStats": [
    { "number": "280", "label": "Patients screened" },
    { "number": "34", "label": "Referrals made" },
    { "number": "18", "label": "Hearing aids planned" }
  ]
}
```

## Permissions

- `stories.read` - View stories
- `stories.create` - Create stories
- `stories.update` - Update stories
- `stories.delete` - Delete stories
- `stories.publish` - Publish stories

## Usage in Frontend

```typescript
// List published stories
const response = await fetch('/api/stories/public?page=1&limit=10');
const { data } = await response.json();

// Get single story
const story = await fetch('/api/stories/public/hearing-test-hawassa');

// Admin: Create story
const newStory = await fetch('/api/stories', {
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json'
  },
  body: JSON.stringify(storyData)
});

// Admin: Update story
await fetch(`/api/stories/${storyId}`, {
  method: 'PUT',
  headers: {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json'
  },
  body: JSON.stringify(updates)
});

// Admin: Duplicate story
await fetch(`/api/stories/${storyId}/duplicate`, {
  method: 'POST',
  headers: { 'Authorization': `Bearer ${token}` }
});

// Admin: Delete story (soft)
await fetch(`/api/stories/${storyId}`, {
  method: 'DELETE',
  headers: { 'Authorization': `Bearer ${token}` }
});

// Admin: Restore from trash
await fetch(`/api/stories/${storyId}/restore`, {
  method: 'POST',
  headers: { 'Authorization': `Bearer ${token}` }
});
```

## Migration

Run the migration to create the stories tables:

```bash
npm run migrate
```

This will execute `004_stories_system.sql` which creates:
- story_types table with default types
- stories table
- story_topics junction table
- story_blocks table
- story_impact_stats table

## Notes

- Stories use soft delete - deleted stories can be restored from trash
- Featured stories appear prominently on the listing page
- Content blocks are ordered by `sort_order`
- Impact stats are separate from content blocks for easier querying
- Slugs must be unique and URL-friendly
- Patient consent should be confirmed before publishing patient stories
