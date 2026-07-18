-- Editable home page decorative images (hero, CTA, testimonials — not shared with other pages)
ALTER TABLE site_settings
  ADD COLUMN IF NOT EXISTS home_page_config JSONB;

UPDATE site_settings
SET home_page_config = COALESCE(
  home_page_config,
  '{
    "heroImage": "/images/hero image second choice.webp",
    "donationCtaImage": "/images/cta-left.webp",
    "testimonialBgImage": "/images/testimonial-bg.webp",
    "ctaEquipmentImage": "/images/cta-equipment.webp"
  }'::jsonb
)
WHERE id = 'global';
