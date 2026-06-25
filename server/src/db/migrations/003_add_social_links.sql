-- Add social_links column to team_members table
ALTER TABLE team_members 
ADD COLUMN IF NOT EXISTS social_links JSONB DEFAULT '[]'::jsonb;
