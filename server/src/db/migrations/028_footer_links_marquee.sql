-- Footer explore links and scrolling marquee words
ALTER TABLE site_settings
  ADD COLUMN IF NOT EXISTS footer_links JSONB,
  ADD COLUMN IF NOT EXISTS footer_marquee_words JSONB;

UPDATE site_settings
SET
  footer_links = COALESCE(
    footer_links,
    '[
      {"label": "Our Work", "href": "/our-work"},
      {"label": "Stories", "href": "/stories"},
      {"label": "Videos", "href": "/videos"},
      {"label": "Contact", "href": "/contact"}
    ]'::jsonb
  ),
  footer_marquee_words = COALESCE(
    footer_marquee_words,
    '["Pan-Africanism", "Campaign", "Hearing", "Care", "Outreach", "Community", "Hope", "Health"]'::jsonb
  )
WHERE id = 'global';
