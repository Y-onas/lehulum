-- Seed homepage FAQ items into faq_items (idempotent)

INSERT INTO faq_items (id, question, answer, category, sort_order, published)
VALUES
  (
    'faq-f1',
    'What is ENT care?',
    'ENT (Ear, Nose, and Throat) care covers conditions affecting hearing, balance, sinuses, throat, and related areas. Our outreach brings specialist ENT services to communities without local access.',
    'General',
    1,
    true
  ),
  (
    'faq-f2',
    'How are donations used?',
    'Donations directly fund mobile clinics, hearing tests, medicine, transport for patients, hearing aids, and full outreach campaign days. We publish field reports for transparency.',
    'Donations',
    2,
    true
  ),
  (
    'faq-f3',
    'Can I request an outreach visit to my town?',
    'Yes. Use our Contact page to submit an outreach request. We prioritize communities with demonstrated need and local health partner support.',
    'Outreach',
    3,
    true
  ),
  (
    'faq-f4',
    'How do you protect patient privacy?',
    'All patient stories require confirmed consent. Names are anonymized unless explicitly approved. Medical content is reviewed before publication.',
    'Privacy',
    4,
    true
  ),
  (
    'faq-f5',
    'Do you work with local hospitals?',
    'Yes. Every mission partners with local health facilities and regional health bureaus for sustainability and referral pathways.',
    'Partnerships',
    5,
    true
  ),
  (
    'faq-f6',
    'How can I volunteer with Lehulum?',
    'We welcome ENT specialists, nurses, and community health professionals. Contact us through our volunteer inquiry form with your qualifications and availability.',
    'Volunteering',
    6,
    true
  ),
  (
    'faq-f7',
    'How do you measure impact?',
    'We track patients screened, consultations completed, referrals made, procedures supported, and follow-up completion rates. Annual impact reports are published on our website.',
    'Impact',
    7,
    true
  ),
  (
    'faq-f8',
    'Are donations tax-deductible?',
    'For eligible jurisdictions, we provide official receipts where supported. International donors should consult their local tax authority. We maintain full financial transparency and donor reporting.',
    'Donations',
    8,
    true
  )
ON CONFLICT (id) DO UPDATE SET
  question = EXCLUDED.question,
  answer = EXCLUDED.answer,
  category = EXCLUDED.category,
  sort_order = EXCLUDED.sort_order,
  published = EXCLUDED.published,
  updated_at = CURRENT_TIMESTAMP;
