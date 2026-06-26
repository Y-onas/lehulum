-- Dedicated story types for Tele Health and Research sections
INSERT INTO story_types (id, name, slug, description, icon) VALUES
  ('type_telehealth', 'Tele Health', 'tele-health', 'Telehealth programs, virtual consultations, and remote ENT care', 'video'),
  ('type_research', 'Research', 'research', 'Research publications, field studies, and program evaluation', 'microscope')
ON CONFLICT (slug) DO NOTHING;
