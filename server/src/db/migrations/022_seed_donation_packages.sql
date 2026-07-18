-- Seed realistic donation packages (USD amounts for ENT outreach)

INSERT INTO donation_packages (
  id, title, slug, amount, currency, description, what_it_covers, icon,
  linked_campaign_id, active, sort_order
)
VALUES
  (
    'dp-ent-consultation',
    'Cover One ENT Consultation',
    'ent-consultation',
    25.00,
    'USD',
    'Fund a specialist ENT consultation for one patient at a mobile clinic or referral center.',
    E'Clinical examination\nBasic diagnosis\nReferral guidance',
    'stethoscope',
    NULL,
    true,
    1
  ),
  (
    'dp-medicine-support',
    'Cover Medicine Support',
    'medicine-support',
    40.00,
    'USD',
    'Provide essential ENT medications for one patient with acute or chronic ear, nose, or throat conditions.',
    E'Antibiotics\nEar drops\nPain relief medication',
    'pill',
    NULL,
    true,
    2
  ),
  (
    'dp-patient-transport',
    'Cover Transport for One Patient',
    'patient-transport',
    35.00,
    'USD',
    'Help a rural patient reach specialist ENT care when local treatment is not available.',
    E'Local transport to clinic\nMeals during travel\nShort-term accommodation if needed',
    'bus',
    NULL,
    true,
    3
  ),
  (
    'dp-hearing-test',
    'Sponsor Hearing Test',
    'hearing-test',
    50.00,
    'USD',
    'Fund audiometry screening and results review for one person.',
    E'Audiometry test\nResults review\nPatient counseling',
    'ear',
    NULL,
    true,
    4
  ),
  (
    'dp-minor-procedure',
    'Cover Minor ENT Procedure',
    'minor-ent-procedure',
    150.00,
    'USD',
    'Support a minor ENT procedure such as ear wax removal, foreign body extraction, or wound care.',
    E'Procedure supplies\nLocal anesthesia\nPost-procedure care',
    'activity',
    NULL,
    true,
    5
  ),
  (
    'dp-hearing-aid',
    'Sponsor Hearing Aid',
    'hearing-aid',
    350.00,
    'USD',
    'Provide a hearing aid with professional fitting and initial follow-up for someone with treatable hearing loss.',
    E'Hearing aid device\nProfessional fitting\nOne follow-up visit',
    'headphones',
    NULL,
    true,
    6
  ),
  (
    'dp-full-treatment',
    'Full Treatment Journey',
    'full-treatment',
    500.00,
    'USD',
    'Cover consultation through recovery for one patient with a moderate ENT condition.',
    E'Specialist consultation\nMedications\nTransport\nFollow-up visit',
    'heart',
    NULL,
    true,
    7
  ),
  (
    'dp-full-medical-care',
    'Full Medical Care for One Person',
    'full-medical-care',
    1600.00,
    'USD',
    'Provide complete medical care for one patient — from diagnosis through treatment, including surgery or hospital care when required.',
    E'Specialist consultation and diagnostics\nSurgery or inpatient procedure\nMedications and supplies\nHospital stay (if needed)\nTransport and follow-up care',
    'shield',
    NULL,
    true,
    8
  ),
  (
    'dp-outreach-day',
    'Sponsor One Outreach Day',
    'outreach-day',
    2000.00,
    'USD',
    'Fund one full day of mobile ENT clinic operations in an underserved community.',
    E'Clinical staff\nPortable equipment\nMedical supplies\nPatient logistics',
    'calendar',
    NULL,
    true,
    9
  ),
  (
    'dp-full-campaign',
    'Sponsor Full Campaign',
    'full-campaign',
    15000.00,
    'USD',
    'Support an entire multi-day outreach campaign in one town or region.',
    E'Multi-day mobile clinic\nCommunity screening\nReferral coordination\nHealth education sessions',
    'flag',
    NULL,
    true,
    10
  )
ON CONFLICT (id) DO UPDATE SET
  title = EXCLUDED.title,
  slug = EXCLUDED.slug,
  amount = EXCLUDED.amount,
  currency = EXCLUDED.currency,
  description = EXCLUDED.description,
  what_it_covers = EXCLUDED.what_it_covers,
  icon = EXCLUDED.icon,
  linked_campaign_id = EXCLUDED.linked_campaign_id,
  active = EXCLUDED.active,
  sort_order = EXCLUDED.sort_order,
  updated_at = CURRENT_TIMESTAMP;
