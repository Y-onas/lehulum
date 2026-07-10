-- Cache Open Graph link preview data for research publications

ALTER TABLE research_posts
  ADD COLUMN IF NOT EXISTS preview_image_url TEXT,
  ADD COLUMN IF NOT EXISTS preview_description TEXT;
