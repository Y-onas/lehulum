-- Editable About page copy (section labels, headings, CTAs, hero image, intro)
ALTER TABLE site_settings
  ADD COLUMN IF NOT EXISTS about_page_config JSONB;

UPDATE site_settings
SET about_page_config = COALESCE(
  about_page_config,
  '{
    "heroLabel": "Who We Are",
    "heroTitle": "",
    "heroIntro": "",
    "missionTitle": "Our Mission",
    "visionTitle": "Our Vision",
    "storySectionLabel": "Our Story",
    "storyHeading": "Specialized Care Where Access Is Limited",
    "aboutBody": "Lehulum Pan-African Health Support brings ear, nose, and throat specialist care to African communities where the nearest ENT doctor may be hours — or days — away. Through mobile clinics, screening missions, and surgical camps, we bridge the gap between need and care.",
    "aboutImage": "/images/hero_about_new.png",
    "impactSectionTitle": "Impact at a glance",
    "valuesSectionLabel": "Our Values",
    "valuesHeading": "What guides our work",
    "ctaTeamLabel": "Meet Our Team",
    "ctaTeamLink": "/team",
    "ctaSupportLabel": "Support Our Mission",
    "ctaSupportLink": "/campaigns"
  }'::jsonb
)
WHERE id = 'global';
