import type {
  Article, MediaItem, Gallery, TeamMember, AdminUser, Topic,
  Location, Category, DonationPackage, Donation, PaymentRecord,
  Campaign, ContactSubmission, OutreachRequest, AuditLogEntry,
  SiteSettings, SEOSettings, RolePermission, FooterSettings,
  Video, Report, StaticPage
} from '@/types';

// ===== Articles =====
export const articles: Article[] = [
  {
    id: '1', title: 'Responding to the cholera outbreak in eastern regions',
    excerpt: 'Crisis response efforts in Goma, DRC.', topic: 'Crisis Response',
    location: 'Goma, DRC', status: 'medical_review', author: 'Dr. Aris Thorne',
    lastUpdated: '22h ago', patientConsent: true, medicalReviewed: false,
    altTextComplete: true, seoComplete: false, blocks: []
  },
  {
    id: '2', title: 'Mental health support for survivors of the Goma earthquake',
    excerpt: 'Supporting communities through trauma.', topic: 'Mental Health',
    location: 'Goma, DRC', status: 'draft', author: 'Maria K.',
    lastUpdated: '1d ago', patientConsent: true, medicalReviewed: true,
    altTextComplete: true, seoComplete: true, blocks: []
  },
  {
    id: '3', title: 'Vaccination logistics across Kabul districts',
    excerpt: 'Reaching remote communities with vaccines.', topic: 'Vaccination',
    location: 'Kabul, Afghanistan', status: 'medical_review', author: 'Lina Chen',
    lastUpdated: '2d ago', patientConsent: true, medicalReviewed: false,
    altTextComplete: true, seoComplete: false, blocks: []
  },
  {
    id: '4', title: 'Water scarcity in Tigray — what changed in 6 months',
    excerpt: 'Six month progress report on water access.', topic: 'Water & Sanitation',
    location: 'Tigray, Ethiopia', status: 'draft', author: 'Amadi Okafor',
    lastUpdated: '3d ago', patientConsent: true, medicalReviewed: true,
    altTextComplete: false, seoComplete: true, blocks: []
  },
  {
    id: '5', title: 'Annual logistics report — supply chain in conflict zones',
    excerpt: 'Comprehensive logistics analysis.', topic: 'Operations',
    location: 'Global', status: 'approved', author: 'Editorial Team',
    lastUpdated: '3d ago', patientConsent: true, medicalReviewed: true,
    altTextComplete: true, seoComplete: true, blocks: []
  },
  {
    id: '6', title: 'Ethics of aid: a patient-centered approach',
    excerpt: 'Rethinking humanitarian ethics.', topic: 'Ethics',
    location: 'Global', status: 'in_review', author: 'Dr. Aris Thorne',
    lastUpdated: '4d ago', patientConsent: true, medicalReviewed: true,
    altTextComplete: true, seoComplete: true, blocks: []
  },
  {
    id: '7', title: 'Vaccine equity in South Sudan',
    excerpt: 'Ensuring fair vaccine distribution.', topic: 'Vaccination',
    location: 'South Sudan', status: 'in_review', author: 'Lina Chen',
    lastUpdated: '9d ago', patientConsent: true, medicalReviewed: true,
    altTextComplete: true, seoComplete: true, blocks: []
  },
  {
    id: '8', title: 'Malnutrition trends Q3 — what the data shows',
    excerpt: 'Quarterly nutrition analysis.', topic: 'Nutrition',
    location: 'Global', status: 'medical_review', author: 'Dr. J. Miller',
    lastUpdated: '6d ago', patientConsent: true, medicalReviewed: false,
    altTextComplete: true, seoComplete: false, blocks: []
  },
  {
    id: '9', title: 'Cholera prevention update — community partnerships',
    excerpt: 'Community-led prevention initiatives.', topic: 'Prevention',
    location: 'Global', status: 'published', author: 'Amadi Okafor',
    lastUpdated: '30 ago', publishedAt: '30d ago', patientConsent: true,
    medicalReviewed: true, altTextComplete: true, seoComplete: true, blocks: []
  },
  {
    id: '10', title: 'Field report: Nairobi clinic update',
    excerpt: 'Monthly clinic operations report.', topic: 'Field Report',
    location: 'Nairobi, Kenya', status: 'scheduled', author: 'Maria K.',
    lastUpdated: '5d ago', scheduledFor: '2026-06-25T10:00:00Z',
    patientConsent: true, medicalReviewed: true, altTextComplete: true,
    seoComplete: true, blocks: []
  }
];

// ===== Media =====
export const mediaItems: MediaItem[] = Array.from({ length: 12 }, (_, i) => ({
  id: `img-${i + 1}`,
  filename: `IMG_${String(i + 1).padStart(3, '0')}.jpg`,
  type: 'image' as const,
  url: `/placeholder.svg`,
  size: Math.floor(Math.random() * 5000) + 500,
  uploadedBy: ['Maria K.', 'Dr. Aris Thorne', 'Lina Chen', 'Amadi Okafor'][i % 4],
  uploadedAt: `${i + 1}d ago`,
  altText: i < 10 ? `Photo ${i + 1} description` : undefined,
  tags: ['field', 'clinic', 'community'][i % 3].split(','),
  usedIn: i < 6 ? [`Article ${i + 1}`] : undefined
}));

export const galleries: Gallery[] = [
  { id: '1', name: 'Goma Crisis Response', images: ['img-1', 'img-2', 'img-3'], template: 'grid', createdAt: '2d ago' },
  { id: '2', name: 'Kabul Vaccination Drive', images: ['img-4', 'img-5'], template: 'masonry', createdAt: '5d ago' },
  { id: '3', name: 'Tigray Water Project', images: ['img-6', 'img-7', 'img-8', 'img-9'], template: 'carousel', createdAt: '1w ago' }
];

// ===== Team Members =====
export const teamMembers: TeamMember[] = [
  {
    id: '1', name: 'Dr. Aris Thorne', role: 'Medical Director',
    bio: 'Leading medical operations across all field sites.',
    displayOrder: 1, active: true,
    socialLinks: [{ platform: 'twitter', url: '#' }, { platform: 'linkedin', url: '#' }]
  },
  {
    id: '2', name: 'Maria K.', role: 'Field Coordinator',
    bio: 'Coordinating on-ground operations in East Africa.',
    displayOrder: 2, active: true,
    socialLinks: [{ platform: 'twitter', url: '#' }]
  },
  {
    id: '3', name: 'Lina Chen', role: 'Program Manager',
    bio: 'Managing vaccination and nutrition programs.',
    displayOrder: 3, active: true,
    socialLinks: [{ platform: 'linkedin', url: '#' }]
  },
  {
    id: '4', name: 'Amadi Okafor', role: 'Communications Lead',
    bio: 'Leading communications and community engagement.',
    displayOrder: 4, active: true,
    socialLinks: [{ platform: 'twitter', url: '#' }, { platform: 'linkedin', url: '#' }]
  },
  {
    id: '5', name: 'Dr. J. Miller', role: 'Research Director',
    bio: 'Overseeing research and data analysis.',
    displayOrder: 5, active: false,
    socialLinks: []
  }
];

// ===== Admin Users =====
export const adminUsers: AdminUser[] = [
  { id: '1', name: 'Dr. Aris Thorne', email: 'aris@storyweaver.org', role: 'super_admin', status: 'active', lastLogin: '23h ago' },
  { id: '2', name: 'Maria K.', email: 'maria@storyweaver.org', role: 'editor', status: 'active', lastLogin: '1d ago' },
  { id: '3', name: 'Lina Chen', email: 'lina@storyweaver.org', role: 'editor', status: 'active', lastLogin: '1d ago' },
  { id: '4', name: 'Amadi Okafor', email: 'amadi@storyweaver.org', role: 'contributor', status: 'active', lastLogin: '1d ago' },
  { id: '5', name: 'Dr. J. Miller', email: 'jmiller@storyweaver.org', role: 'viewer', status: 'active', lastLogin: '3d ago' },
  { id: '6', name: 'S. Hassan', email: 'hassan@storyweaver.org', role: 'contributor', status: 'suspended', lastLogin: '7d ago' }
];

// ===== Topics =====
export const topics: Topic[] = [
  { id: '1', name: 'Crisis Response', slug: 'crisis-response', color: '#ef4444', description: 'Emergency and crisis response coverage', articleCount: 3 },
  { id: '2', name: 'Mental Health', slug: 'mental-health', color: '#8b5cf6', description: 'Mental health and psychosocial support', articleCount: 2 },
  { id: '3', name: 'Vaccination', slug: 'vaccination', color: '#06b6d4', description: 'Vaccination programs and logistics', articleCount: 3 },
  { id: '4', name: 'Water & Sanitation', slug: 'water-sanitation', color: '#3b82f6', description: 'WASH programs and initiatives', articleCount: 2 },
  { id: '5', name: 'Operations', slug: 'operations', color: '#f59e0b', description: 'Logistics and operational updates', articleCount: 2 },
  { id: '6', name: 'Nutrition', slug: 'nutrition', color: '#10b981', description: 'Nutrition programs and research', articleCount: 1 },
  { id: '7', name: 'Ethics', slug: 'ethics', color: '#ec4899', description: 'Humanitarian ethics discussions', articleCount: 1 },
  { id: '8', name: 'Prevention', slug: 'prevention', color: '#14b8a6', description: 'Disease prevention initiatives', articleCount: 1 }
];

// ===== Locations =====
export const locations: Location[] = [
  { id: '1', name: 'Goma', country: 'DRC', coordinates: { lat: -1.6585, lng: 29.2203 }, description: 'Eastern DRC field operations', activeMissions: 3, articleCount: 2 },
  { id: '2', name: 'Kabul', country: 'Afghanistan', coordinates: { lat: 34.5553, lng: 69.2075 }, description: 'Afghanistan program base', activeMissions: 2, articleCount: 1 },
  { id: '3', name: 'Tigray', country: 'Ethiopia', coordinates: { lat: 14.0324, lng: 38.3166 }, description: 'Northern Ethiopia operations', activeMissions: 2, articleCount: 1 },
  { id: '4', name: 'South Sudan', country: 'South Sudan', coordinates: { lat: 6.8770, lng: 31.3070 }, description: 'South Sudan field sites', activeMissions: 2, articleCount: 1 },
  { id: '5', name: 'Nairobi', country: 'Kenya', coordinates: { lat: -1.2921, lng: 36.8219 }, description: 'Regional coordination hub', activeMissions: 1, articleCount: 1 }
];

// ===== Categories =====
export const categories: Category[] = [
  { id: '1', name: 'Field Reports', slug: 'field-reports', icon: 'FileText', sortOrder: 1, articleCount: 3 },
  { id: '2', name: 'Research', slug: 'research', icon: 'Microscope', sortOrder: 2, articleCount: 2, parentId: '1' },
  { id: '3', name: 'Patient Stories', slug: 'patient-stories', icon: 'Heart', sortOrder: 3, articleCount: 2 },
  { id: '4', name: 'Program Updates', slug: 'program-updates', icon: 'RefreshCw', sortOrder: 4, articleCount: 3 },
  { id: '5', name: 'Annual Reports', slug: 'annual-reports', icon: 'BarChart3', sortOrder: 5, articleCount: 1, parentId: '1' }
];

// ===== Donation Packages =====
export const donationPackages: DonationPackage[] = [
  { id: '1', name: 'Emergency Relief', amount: 25, description: 'Basic emergency supplies', impactDescription: 'Provides emergency food and water for 1 family for 1 week', enabled: true, recurring: true },
  { id: '2', name: 'Medical Kit', amount: 50, description: 'Essential medical supplies', impactDescription: 'Provides medical supplies for 5 patients', enabled: true, recurring: true },
  { id: '3', name: 'Full Care Package', amount: 100, description: 'Comprehensive care bundle', impactDescription: 'Provides full medical care including surgery for 1 patient', enabled: true, recurring: false },
  { id: '4', name: 'Community Support', amount: 250, description: 'Community-level intervention', impactDescription: 'Supports a community health worker for 1 month', enabled: true, recurring: false },
  { id: '5', name: 'Custom', amount: 0, description: 'Choose your amount', impactDescription: 'Your contribution makes a difference', enabled: true, recurring: true }
];

// ===== Donations =====
export const donations: Donation[] = [
  { id: '1', donorName: 'Sarah Johnson', donorEmail: 'sarah@email.com', amount: 50, campaignId: '1', campaignName: 'Winter Readiness', status: 'completed', paymentMethod: 'Credit Card', createdAt: '2h ago', thanked: true },
  { id: '2', donorName: 'Michael Chen', donorEmail: 'mchen@email.com', amount: 100, campaignId: '1', campaignName: 'Winter Readiness', status: 'completed', paymentMethod: 'PayPal', createdAt: '5h ago', thanked: true },
  { id: '3', donorName: 'Emma Williams', donorEmail: 'emma@email.com', amount: 25, status: 'completed', paymentMethod: 'Credit Card', createdAt: '1d ago', thanked: false },
  { id: '4', donorName: 'James Brown', donorEmail: 'james@email.com', amount: 250, campaignId: '2', campaignName: 'Cholera Prevention', status: 'completed', paymentMethod: 'Bank Transfer', createdAt: '2d ago', thanked: true },
  { id: '5', donorName: 'Lisa Davis', donorEmail: 'lisa@email.com', amount: 50, status: 'pending', paymentMethod: 'Credit Card', createdAt: '3d ago', thanked: false }
];

// ===== Payment Records =====
export const paymentRecords: PaymentRecord[] = [
  { id: '1', transactionId: 'pi_3Oxxx1', gateway: 'Stripe', amount: 50, status: 'success', paymentMethod: 'Visa ••••4242', createdAt: '2h ago', donorName: 'Sarah Johnson' },
  { id: '2', transactionId: 'pi_3Oxxx2', gateway: 'Stripe', amount: 100, status: 'success', paymentMethod: 'PayPal', createdAt: '5h ago', donorName: 'Michael Chen' },
  { id: '3', transactionId: 'pi_3Oxxx3', gateway: 'Stripe', amount: 25, status: 'success', paymentMethod: 'Mastercard ••••8888', createdAt: '1d ago', donorName: 'Emma Williams' },
  { id: '4', transactionId: 'pi_3Oxxx4', gateway: 'Stripe', amount: 250, status: 'failed', paymentMethod: 'Visa ••••1234', createdAt: '2d ago', donorName: 'James Brown' },
  { id: '5', transactionId: 'pi_3Oxxx5', gateway: 'Stripe', amount: 50, status: 'pending', paymentMethod: 'Amex ••••0005', createdAt: '3d ago', donorName: 'Lisa Davis' }
];

// ===== Campaigns =====
export const campaigns: Campaign[] = [
  { id: '1', title: 'Winter Readiness', description: 'Prepare communities for winter in Syria', goal: 100000, raised: 45000, status: 'active', startDate: '2026-01-01', donationPackages: ['1', '2', '3'], createdAt: '30d ago' },
  { id: '2', title: 'Cholera Prevention', description: 'Prevent cholera spread in conflict zones', goal: 50000, raised: 32000, status: 'active', startDate: '2026-02-15', donationPackages: ['1', '2'], createdAt: '15d ago' },
  { id: '3', title: 'Vaccination Drive', description: 'Mass vaccination campaign in Kabul', goal: 75000, raised: 75000, status: 'ended', startDate: '2026-01-01', endDate: '2026-05-31', donationPackages: ['2', '3'], createdAt: '60d ago' }
];

// ===== Contact Submissions =====
export const contactSubmissions: ContactSubmission[] = [
  { id: '1', name: 'Robert Wilson', email: 'rob@email.com', subject: 'Partnership Inquiry', message: 'We would like to partner with your organization...', read: false, priority: 'high', createdAt: '3h ago', responded: false },
  { id: '2', name: 'Anna Lee', email: 'anna@email.com', subject: 'Donation Question', message: 'Can I donate in-kind items?', read: true, priority: 'low', createdAt: '1d ago', responded: true },
  { id: '3', name: 'David Park', email: 'david@email.com', subject: 'Volunteer Interest', message: 'I would like to volunteer as a medical professional...', read: false, priority: 'medium', createdAt: '2d ago', responded: false },
  { id: '4', name: 'Rachel Green', email: 'rachel@email.com', subject: 'Media Inquiry', message: 'Requesting an interview for our publication...', read: true, priority: 'medium', createdAt: '3d ago', responded: false }
];

// ===== Outreach Requests =====
export const outreachRequests: OutreachRequest[] = [
  { id: '1', organization: 'Global Health Alliance', contactName: 'Dr. Sarah Kim', contactEmail: 'sarah@gha.org', requestType: 'partnership', status: 'in_progress', notes: 'Initial meeting scheduled', followUpDate: '2026-06-25', createdAt: '1w ago' },
  { id: '2', organization: 'MedCorps International', contactName: 'James Wright', contactEmail: 'james@medi.org', requestType: 'volunteering', status: 'new', notes: '10 medical volunteers available', createdAt: '3d ago' },
  { id: '3', organization: 'University of Nairobi', contactName: 'Prof. Amina Osei', contactEmail: 'amina@uon.ac.ke', requestType: 'speaking', status: 'completed', notes: 'Speaking engagement completed successfully', createdAt: '2w ago' },
  { id: '4', organization: 'Hope Foundation', contactName: 'Michael Torres', contactEmail: 'michael@hopefdn.org', requestType: 'partnership', status: 'declined', notes: 'Does not align with current priorities', createdAt: '1w ago' }
];

// ===== Audit Log =====
export const auditLog: AuditLogEntry[] = [
  { id: '1', userId: '1', userName: 'Dr. Aris Thorne', action: 'published', entityType: 'article', entityId: '1', details: 'Approved Article - Sudan logistics', ipAddress: '192.168.1.1', createdAt: '23h ago' },
  { id: '2', userId: '2', userName: 'Maria K.', action: 'created', entityType: 'media', entityId: 'img-1', details: 'Uploaded Media - 12 photos - Port-au-Prince', ipAddress: '192.168.1.2', createdAt: '1d ago' },
  { id: '3', userId: '3', userName: 'Lina Chen', action: 'updated', entityType: 'article', entityId: '7', details: 'Edited Article - Vaccine equity in South Sudan', ipAddress: '192.168.1.3', createdAt: '1d ago' },
  { id: '4', userId: '4', userName: 'Amadi Okafor', action: 'published', entityType: 'campaign', entityId: '2', details: 'Published Campaign - Cholera prevention', ipAddress: '192.168.1.4', createdAt: '1d ago' },
  { id: '5', userId: '5', userName: 'Dr. J. Miller', action: 'updated', entityType: 'article', entityId: '8', details: 'Requested changes on Article - Malnutrition trends Q3', ipAddress: '192.168.1.5', createdAt: '1d ago' },
  { id: '6', userId: '6', userName: 'S. Hassan', action: 'settings_changed', entityType: 'settings', entityId: 'roles', details: 'Attempted forbidden action on Settings - Roles', ipAddress: '192.168.1.6', createdAt: '1d ago' }
];

// ===== Settings =====
export const siteSettings: SiteSettings = {
  siteName: 'Story Weaver Pro',
  tagline: 'Humanitarian storytelling platform',
  contactEmail: 'contact@storyweaver.org',
  contactPhone: '+1 (555) 123-4567',
  socialLinks: [
    { platform: 'twitter', url: 'https://twitter.com/storyweaver' },
    { platform: 'facebook', url: 'https://facebook.com/storyweaver' },
    { platform: 'instagram', url: 'https://instagram.com/storyweaver' },
    { platform: 'linkedin', url: 'https://linkedin.com/company/storyweaver' }
  ],
  timezone: 'UTC'
};

export const seoSettings: SEOSettings = {
  defaultMetaTitle: 'Story Weaver Pro - Humanitarian Stories',
  defaultMetaDescription: 'Discover powerful stories from humanitarian efforts worldwide.',
  googleAnalyticsId: 'G-XXXXXXXXXX',
  verificationCodes: [
    { platform: 'google', code: 'abc123' },
    { platform: 'bing', code: 'def456' }
  ]
};

export const rolePermissions: RolePermission[] = [
  {
    role: 'super_admin',
    permissions: {
      content: { create: true, edit: true, delete: true, publish: true },
      media: { upload: true, edit: true, delete: true },
      users: { view: true, create: true, edit: true, delete: true },
      settings: { view: true, edit: true },
      audit: { view: true }
    }
  },
  {
    role: 'editor',
    permissions: {
      content: { create: true, edit: true, delete: false, publish: true },
      media: { upload: true, edit: true, delete: false },
      users: { view: true, create: false, edit: false, delete: false },
      settings: { view: true, edit: false },
      audit: { view: false }
    }
  },
  {
    role: 'contributor',
    permissions: {
      content: { create: true, edit: true, delete: false, publish: false },
      media: { upload: true, edit: false, delete: false },
      users: { view: false, create: false, edit: false, delete: false },
      settings: { view: false, edit: false },
      audit: { view: false }
    }
  },
  {
    role: 'viewer',
    permissions: {
      content: { create: false, edit: false, delete: false, publish: false },
      media: { upload: false, edit: false, delete: false },
      users: { view: false, create: false, edit: false, delete: false },
      settings: { view: false, edit: false },
      audit: { view: false }
    }
  }
];

export const footerSettings: FooterSettings = {
  footerText: 'Story Weaver Pro - Amplifying humanitarian voices worldwide.',
  quickLinks: [
    { label: 'About Us', url: '/about' },
    { label: 'Our Work', url: '/work' },
    { label: 'Get Involved', url: '/involved' },
    { label: 'Contact', url: '/contact' }
  ],
  copyrightText: '© 2026 Story Weaver Pro. All rights reserved.',
  legalLinks: [
    { label: 'Privacy Policy', url: '/privacy' },
    { label: 'Terms of Service', url: '/terms' }
  ]
};

// ===== Videos =====
export const videos: Video[] = [
  { id: '1', title: 'Goma Crisis Response Documentary', url: 'https://youtube.com/watch?v=abc123', platform: 'youtube', category: 'Documentary', tags: ['crisis', 'drc'], views: 12500, duration: '15:30', uploadedAt: '2w ago', embedCode: '<iframe>...</iframe>' },
  { id: '2', title: 'Kabul Vaccination Drive Report', url: 'https://youtube.com/watch?v=def456', platform: 'youtube', category: 'Field Report', tags: ['vaccination', 'afghanistan'], views: 8300, duration: '8:45', uploadedAt: '1w ago', embedCode: '<iframe>...</iframe>' },
  { id: '3', title: 'Community Health Worker Training', url: 'https://vimeo.com/123456', platform: 'vimeo', category: 'Training', tags: ['training', 'community'], views: 4200, duration: '22:15', uploadedAt: '3d ago', embedCode: '<iframe>...</iframe>' }
];

// ===== Reports =====
export const reports: Report[] = [
  { id: '1', title: 'Q2 2026 Field Operations Report', location: 'East Africa', summary: 'Comprehensive review of field operations across East Africa.', impactMetrics: [{ label: 'Patients Treated', value: '12,500' }, { label: 'Vaccinations', value: '8,300' }, { label: 'Communities Served', value: '45' }], photos: ['img-1', 'img-2', 'img-3'], createdAt: '2w ago', status: 'published' },
  { id: '2', title: 'Goma Earthquake Response', location: 'Goma, DRC', summary: 'Emergency response to the Goma earthquake.', impactMetrics: [{ label: 'People Rescued', value: '150' }, { label: 'Emergency Kits', value: '2,000' }, { label: 'Medical Procedures', value: '800' }], photos: ['img-4', 'img-5'], createdAt: '1w ago', status: 'published' },
  { id: '3', title: 'Tigray Water Project Update', location: 'Tigray, Ethiopia', summary: 'Six-month progress on water access initiatives.', impactMetrics: [{ label: 'Wells Built', value: '12' }, { label: 'People with Clean Water', value: '25,000' }], photos: ['img-6', 'img-7'], createdAt: '3d ago', status: 'draft' }
];

// ===== Static Pages =====
export const staticPages: StaticPage[] = [
  { id: '1', title: 'About Us', slug: 'about', content: 'Story Weaver Pro is a humanitarian storytelling platform...', seoTitle: 'About Story Weaver Pro', seoDescription: 'Learn about our mission and team.', lastUpdated: '2w ago' },
  { id: '2', title: 'Our Mission', slug: 'mission', content: 'Our mission is to amplify humanitarian voices...', seoTitle: 'Our Mission', seoDescription: 'Discover our mission to tell humanitarian stories.', lastUpdated: '1w ago' },
  { id: '3', title: 'FAQ', slug: 'faq', content: 'Frequently asked questions about our work...', seoTitle: 'FAQ', seoDescription: 'Find answers to common questions.', lastUpdated: '3d ago' }
];

// ===== Dashboard KPIs =====
export const dashboardKPIs = {
  published: { value: 1, change: '+4 this week' },
  drafts: { value: 2, change: '' },
  medicalReview: { value: 3, change: 'Requires sign-off' },
  activeCampaigns: { value: 3, change: '' },
  donations: { value: '$7.0M', change: '+12% vs LY' },
  inquiries: { value: 2, change: '' }
};

// ===== Critical Action Items =====
export const criticalActionItems = [
  { id: 1, type: 'consent' as const, message: '2 patient stories need consent confirmation', detail: 'Required by legal & medical review before publishing.', action: 'Resolve' },
  { id: 2, type: 'alt_text' as const, message: '2 uploaded images missing alt text', detail: 'Accessibility compliance deficit. Bulk-edit available.', action: 'Bulk edit' },
  { id: 3, type: 'seo' as const, message: '2 articles missing SEO descriptions', detail: 'Open the article and add a meta description ≤ 160 chars.', action: 'Review' },
  { id: 4, type: 'campaign' as const, message: '1 campaign is active but has no donation package', detail: 'Winter readiness — Syria needs at least one package attached.', action: 'Open campaign' }
];

// ===== Status badge colors =====
export const statusColors: Record<string, { bg: string; text: string }> = {
  draft: { bg: 'bg-gray-100', text: 'text-gray-600' },
  in_review: { bg: 'bg-amber-50', text: 'text-amber-700' },
  medical_review: { bg: 'bg-emerald-50', text: 'text-emerald-700' },
  approved: { bg: 'bg-blue-50', text: 'text-blue-700' },
  scheduled: { bg: 'bg-purple-50', text: 'text-purple-700' },
  published: { bg: 'bg-brand-yellow/10', text: 'text-brand-black' },
  archived: { bg: 'bg-gray-50', text: 'text-gray-500' },
  active: { bg: 'bg-brand-yellow/10', text: 'text-brand-black' },
  paused: { bg: 'bg-amber-50', text: 'text-amber-700' },
  ended: { bg: 'bg-gray-50', text: 'text-gray-500' },
  completed: { bg: 'bg-brand-yellow/10', text: 'text-brand-black' },
  pending: { bg: 'bg-amber-50', text: 'text-amber-700' },
  failed: { bg: 'bg-red-50', text: 'text-red-700' },
  refunded: { bg: 'bg-gray-50', text: 'text-gray-500' },
  success: { bg: 'bg-brand-yellow/10', text: 'text-brand-black' },
  new: { bg: 'bg-blue-50', text: 'text-blue-700' },
  in_progress: { bg: 'bg-amber-50', text: 'text-amber-700' },
  resolved: { bg: 'bg-brand-yellow/10', text: 'text-brand-black' },
  declined: { bg: 'bg-red-50', text: 'text-red-700' },
  high: { bg: 'bg-red-50', text: 'text-red-700' },
  medium: { bg: 'bg-amber-50', text: 'text-amber-700' },
  low: { bg: 'bg-gray-50', text: 'text-gray-500' },
};
