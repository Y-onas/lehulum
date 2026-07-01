-- Editable Contact page copy and hero image
ALTER TABLE site_settings
  ADD COLUMN IF NOT EXISTS contact_page_config JSONB;

UPDATE site_settings
SET contact_page_config = COALESCE(
  contact_page_config,
  '{
    "heroImage": "/images/about-clinic.png",
    "heroTitle": "",
    "heroHighlight": "",
    "sectionLabel": "Contact Us",
    "heading": "Let''s Start a Conversation",
    "intro": "Reach out to our team to request outreach, explore partnership, or ask about our work across African communities. We respond within 2–3 business days.",
    "infoNote": "For media or patient story inquiries, please include \"Media\" in your message so we can route it to the right team."
  }'::jsonb
)
WHERE id = 'global';
