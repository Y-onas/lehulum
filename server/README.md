# Healing Voices ENT Outreach - Backend API

Professional Node.js/TypeScript backend for the NGO CMS platform.

## Tech Stack

- **Runtime**: Node.js with TypeScript
- **Framework**: Express.js
- **Database**: Neon PostgreSQL (serverless)
- **Authentication**: Clerk (Google + Email)
- **Authorization**: Custom RBAC with Neon
- **Media Storage**: Cloudinary
- **Video Hosting**: YouTube (URLs only)
- **Validation**: Zod

## Project Structure

```
server/
├── src/
│   ├── config/          # Configuration (env, database, cors, logger)
│   ├── db/              # Database migrations and seeds
│   ├── modules/         # Feature modules (auth, admin, media, articles, etc.)
│   ├── shared/          # Shared utilities and middleware
│   ├── app.ts           # Express app setup
│   └── server.ts        # Server entry point
├── tsconfig.json
└── README.md
```

## Setup

### 1. Install Dependencies

```bash
npm install
```

### 2. Environment Variables

Ensure `.env` at project root contains:

```env
# Database
DATABASE_URL=postgresql://...

# Clerk
CLERK_SECRET_KEY=sk_...
VITE_CLERK_PUBLISHABLE_KEY=pk_...
CLERK_WEBHOOK_SECRET=whsec_...

# Cloudinary
CLOUDINARY_CLOUD_NAME=...
CLOUDINARY_API_KEY=...
CLOUDINARY_API_SECRET=...

# App
VITE_APP_URL=http://localhost:3000
VITE_SUPER_ADMIN_EMAIL=yonasdegarege21@gmail.com

# Chapa Payments (optional — enable when ready)
CHAPA_SECRET_KEY=CHASECK_TEST-...
CHAPA_WEBHOOK_SECRET=whsec_...
# CHAPA_CALLBACK_URL=http://localhost:3000/donate/callback
# CHAPA_RETURN_URL=http://localhost:3000/donate/success

# Server
PORT=3001
ALLOWED_ORIGINS=http://localhost:3000
```

### 3. Run Migrations

Migrations run automatically on server start, or manually:

```bash
tsx server/src/db/migrate.ts
```

### 4. Start Development Server

```bash
npm run dev:api
```

Or run both frontend and backend:

```bash
npm run dev:all
```

## API Endpoints

### Authentication

- `GET /api/auth/me` - Get current user
- `POST /api/auth/webhooks/clerk` - Clerk webhook (internal)

### Admin Users

- `GET /api/admin-users` - List all admins
- `GET /api/admin-users/:id` - Get specific admin
- `PATCH /api/admin-users/:id/role` - Update admin role
- `PATCH /api/admin-users/:id/suspend` - Suspend admin
- `DELETE /api/admin-users/:id` - Delete admin

### Media

- `GET /api/media` - List media assets
- `POST /api/media` - Upload image to Cloudinary
- `PATCH /api/media/:id` - Update media metadata
- `DELETE /api/media/:id` - Delete media

### Videos

- `POST /api/videos/parse-youtube-url` - Parse YouTube URL (public)
- `GET /api/videos` - List videos
- `POST /api/videos` - Create video entry
- `PATCH /api/videos/:id` - Update video
- `DELETE /api/videos/:id` - Delete video

## Authentication Flow

1. User signs in with Clerk (Google or email)
2. Clerk webhook syncs user to `admin_users` table
3. Frontend sends Clerk session token in `Authorization: Bearer <token>` header
4. Backend verifies token with Clerk
5. Backend checks if user exists in `admin_users` with active status
6. Backend loads user's role and permissions
7. Request proceeds with user context

## Authorization

### Roles

- **Super Admin**: Full system access, cannot delete last super admin
- **Content Manager**: Articles, stories, media, works, reports
- **Medical Reviewer**: Review and approve medical content
- **Campaign Manager**: Campaigns and donation packages
- **Media Manager**: Media library and videos
- **Finance Viewer**: View donations and audit logs
- **Viewer**: Read-only access

### Permission Enforcement

Use middleware:

```typescript
import { requireAuth } from './modules/auth/auth.middleware.js';
import { requirePermission } from './modules/rbac/rbac.middleware.js';

router.post('/articles', 
  requireAuth, 
  requirePermission('articles:create'),
  handler
);
```

## Super Admin Setup

The super admin is auto-created when they first sign in via Clerk:

1. Email must match `VITE_SUPER_ADMIN_EMAIL` in env
2. Clerk webhook creates admin user with `super_admin` role
3. Subsequent sign-ins update user data

## Database Migrations

Migrations are SQL files in `server/src/db/migrations/`:

- `001_init_schema.sql` - Core tables (roles, permissions, admin_users, topics, locations, media, articles, videos, works, campaigns)
- `002_additional_tables.sql` - Additional tables (donation_packages, donation_interests, reports, team, pages, settings, contact, outreach, audit_logs, faq)
- `003_add_social_links.sql` - `social_links` JSONB column on `team_members`
- `004_stories_system.sql` - Stories module (`story_types`, `stories`, `story_topics`, `story_blocks`, `story_impact_stats`)
- `005_story_video_blocks.sql` - Adds `video` to allowed `story_blocks` types
- `006_add_work_project_type.sql` - `project_type` column on `works` (default: Mission)
- `007_site_about_fields.sql` - About/branding fields on `site_settings` (tagline, mission, vision, history, values)
- `008_site_motto.sql` - `motto` column on `site_settings`; updates default tagline
- `009_telehealth_research_story_types.sql` - Tele Health and Research story types
- `010_telehealth_research_posts.sql` - `tele_health_posts` and `research_posts` tables
- `011_work_campaign_date_checks.sql` - Date-range checks on `works` and `campaigns`

## Audit Logging

All important actions are logged:

```typescript
import { logAuditAction } from './modules/audit-logs/audit-logs.service.js';

await logAuditAction({
  actorId: req.user.userId,
  actorEmail: req.user.email,
  action: 'published',
  entityType: 'article',
  entityId: articleId,
  beforeData: { status: 'draft' },
  afterData: { status: 'published' },
  ipAddress: req.ip,
  userAgent: req.get('user-agent'),
});
```

## Media Upload Flow

1. Admin uploads image via frontend
2. Frontend sends multipart form data to `/api/media`
3. Backend uploads to Cloudinary
4. Backend stores metadata in `media_assets` table
5. Returns media asset with Cloudinary URL

Admins never see Cloudinary - it's abstracted.

## YouTube Video Flow

1. Admin pastes YouTube URL
2. Frontend calls `/api/videos/parse-youtube-url` (public endpoint)
3. Backend extracts video ID and generates thumbnail URL
4. Frontend previews thumbnail
5. Admin confirms and saves
6. Backend stores YouTube URL, video ID, and thumbnail in `videos` table

No video uploads or iframe management needed.

## Security

- All routes (except health check and YouTube parse) require authentication
- Clerk verifies JWT tokens
- Database enforces RBAC permissions
- Rate limiting on public endpoints (TODO)
- SQL injection protection via parameterized queries
- File upload limits (10MB max)
- CORS restricted to allowed origins
- Audit logs all sensitive actions

## Error Handling

Centralized error handling with typed errors:

```typescript
import { ApiError } from './shared/middleware/error.middleware.js';

throw new ApiError(400, 'Invalid input');
```

Zod validation errors are automatically caught and formatted.

## Development

### Hot Reload

```bash
npm run dev:api
```

Uses `tsx watch` for instant TypeScript reloading.

### Type Safety

All requests have typed interfaces:

```typescript
interface AuthRequest extends Request {
  user?: UserContext;
}
```

### Debugging

Set `NODE_ENV=development` to see debug logs.

## Production Build

```bash
npm run build:api
npm run start:api
```

## Next Steps

1. ✅ Core auth and RBAC
2. ✅ Media and video management
3. 🔄 Articles with block-based editor
4. 🔄 Campaigns with donation packages
5. 🔄 Works/missions management
6. 🔄 Team members
7. 🔄 Reports and pages
8. 🔄 Contact and outreach requests
9. 🔄 Site settings
10. 🔄 Dashboard analytics
11. ⏳ Payment integration (future)

## Notes

- No Strapi - custom CMS backend
- No Next.js - separate React frontend
- No payment integration yet - structure exists for future addition
- All patient stories require consent confirmation
- Medical content requires review workflow
- Cannot delete last super admin (safety rule)
