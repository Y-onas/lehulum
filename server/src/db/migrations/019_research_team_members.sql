-- Research publications: team member authors + publication source

ALTER TABLE research_posts
  ADD COLUMN IF NOT EXISTS publication_source VARCHAR(100);

CREATE TABLE IF NOT EXISTS research_post_team_members (
  research_post_id VARCHAR(50) NOT NULL REFERENCES research_posts(id) ON DELETE CASCADE,
  team_member_id VARCHAR(50) NOT NULL REFERENCES team_members(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (research_post_id, team_member_id)
);

CREATE INDEX IF NOT EXISTS idx_research_post_team_members_member
  ON research_post_team_members(team_member_id);

CREATE INDEX IF NOT EXISTS idx_research_post_team_members_post
  ON research_post_team_members(research_post_id);
