-- Add impact + how-to-help image groups to home_page_config
UPDATE site_settings
SET home_page_config = COALESCE(home_page_config, '{}'::jsonb)
  || jsonb_build_object(
    'impactStatImages', COALESCE(
      home_page_config->'impactStatImages',
      '{
        "patientsScreened": "/images/Patients Screened.webp",
        "communitiesReached": "/images/impact-2.webp",
        "consultationsCompleted": "/images/Consultations Completed.webp"
      }'::jsonb
    ),
    'howToHelpCardImages', COALESCE(
      home_page_config->'howToHelpCardImages',
      '[
        "/images/helping.webp",
        "/images/hero_about_new.webp",
        "/images/about-clinic.webp",
        "/images/ent_specialists_clinic_new.webp"
      ]'::jsonb
    )
  )
WHERE id = 'global';
