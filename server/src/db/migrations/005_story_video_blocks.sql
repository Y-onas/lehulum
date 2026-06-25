ALTER TABLE story_blocks
DROP CONSTRAINT IF EXISTS story_blocks_type_check;

ALTER TABLE story_blocks
ADD CONSTRAINT story_blocks_type_check CHECK (type IN (
  'paragraph',
  'intro_paragraph',
  'quote',
  'image',
  'video',
  'impact_numbers',
  'donation_cta',
  'campaign_box'
));
