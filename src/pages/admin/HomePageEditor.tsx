import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import { ArrowLeft, Loader2, Save } from 'lucide-react';
import { toast } from 'sonner';
import PageHeader from '@/components/admin/shared/PageHeader';
import ErrorMessage from '@/components/admin/shared/ErrorMessage';
import AdminFormDraftBanner from '@/components/admin/shared/AdminFormDraftBanner';
import ImageUploader from '@/components/admin/ImageUploader';
import { useAdminAPI } from '@/lib/api-client';
import FormErrorSummary from '@/components/admin/shared/FormErrorSummary';
import { useAdminFormErrors } from '@/hooks/useAdminFormErrors';
import { useAdminFormDraft } from '@/hooks/useAdminFormDraft';
import { useCMS } from '@/contexts/CMSContext';
import {
  DEFAULT_HOME_PAGE_IMAGES,
  mergeHomePageConfig,
  pickHomePageImagesForStore,
} from '@/lib/homePageImages';
import type { HomePageImagesConfig } from '@/types/content';
import type { SiteSettingsApiData, SiteSettingsGetResponse } from '@/lib/siteSettingsApi';

function mapApiToForm(data: SiteSettingsApiData): HomePageImagesConfig {
  return mergeHomePageConfig(data.home_page_config);
}

type ImageGroup = {
  id: string;
  title: string;
  description: string;
  note?: string;
  fields: {
    label: string;
    hint: string;
    getUrl: (form: HomePageImagesConfig) => string;
    onChange: (form: HomePageImagesConfig, url: string) => HomePageImagesConfig;
  }[];
};

const IMAGE_GROUPS: ImageGroup[] = [
  {
    id: 'hero',
    title: '1. Hero section',
    description: 'Top of the home page — full-width background behind the main headline.',
    fields: [
      {
        label: 'Hero background',
        hint: 'Shown behind the main headline and primary buttons.',
        getUrl: (form) => form.heroImage,
        onChange: (form, url) => ({ ...form, heroImage: url }),
      },
    ],
  },
  {
    id: 'impact',
    title: '2. Our Impact section',
    description:
      'Three large stat cards on the home page. Numbers update automatically from published work — you only change the photos here.',
    fields: [
      {
        label: 'Patients Screened card',
        hint: 'First impact card (left on desktop).',
        getUrl: (form) => form.impactStatImages.patientsScreened,
        onChange: (form, url) => ({
          ...form,
          impactStatImages: { ...form.impactStatImages, patientsScreened: url },
        }),
      },
      {
        label: 'Communities Reached card',
        hint: 'Middle impact card.',
        getUrl: (form) => form.impactStatImages.communitiesReached,
        onChange: (form, url) => ({
          ...form,
          impactStatImages: { ...form.impactStatImages, communitiesReached: url },
        }),
      },
      {
        label: 'Consultations Completed card',
        hint: 'Third impact card (right on desktop).',
        getUrl: (form) => form.impactStatImages.consultationsCompleted,
        onChange: (form, url) => ({
          ...form,
          impactStatImages: { ...form.impactStatImages, consultationsCompleted: url },
        }),
      },
    ],
  },
  {
    id: 'how-to-help',
    title: '3. How You Can Help section',
    description:
      'Background photos for the donation package carousel. Titles and prices come from Donations admin.',
    note: 'Card 1 = first package shown, Card 2 = second, and so on (left to right).',
    fields: [1, 2, 3, 4].map((slot) => ({
      label: `Donation card ${slot}`,
      hint: `Background for package slot ${slot} on the home page carousel.`,
      getUrl: (form) => form.howToHelpCardImages[slot - 1] ?? '',
      onChange: (form: HomePageImagesConfig, url: string) => {
        const next = [...form.howToHelpCardImages];
        next[slot - 1] = url;
        return { ...form, howToHelpCardImages: next };
      },
    })),
  },
  {
    id: 'donation-cta',
    title: '4. Donation CTA (bottom)',
    description: 'Images in the final donate section at the bottom of the home page.',
    fields: [
      {
        label: 'Main donation panel',
        hint: 'Large image with the donation headline overlay.',
        getUrl: (form) => form.donationCtaImage,
        onChange: (form, url) => ({ ...form, donationCtaImage: url }),
      },
      {
        label: 'Equipment tile',
        hint: 'Small square image in the donation grid (top-left tile).',
        getUrl: (form) => form.ctaEquipmentImage,
        onChange: (form, url) => ({ ...form, ctaEquipmentImage: url }),
      },
    ],
  },
];

const MANAGED_ELSEWHERE = [
  { label: 'About section photo', where: 'Pages → About Us' },
  { label: 'Campaign cards', where: 'Campaigns admin' },
  { label: 'Programs / Our Work cards', where: 'Our Work admin' },
  { label: 'Blog & story cards', where: 'Stories admin' },
  { label: 'Testimonials section', where: 'Only shows when published patient stories have quotes — story photos from Stories admin' },
  { label: 'Donation package text & prices', where: 'Donations admin' },
];

export default function HomePageEditor() {
  const api = useAdminAPI();
  const navigate = useNavigate();
  const { store } = useCMS();
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState<HomePageImagesConfig | null>(null);
  const [baseline, setBaseline] = useState<HomePageImagesConfig | null>(null);
  const { fieldErrors, clearAllErrors, reportSaveError } = useAdminFormErrors();

  const { draftSavedAt, hasDraft, discardDraft, clearDraft } = useAdminFormDraft({
    draftId: 'home-page-images',
    data: form ?? baseline ?? mergeHomePageConfig(DEFAULT_HOME_PAGE_IMAGES),
    setData: setForm,
    baseline,
    ready: !loading && form !== null && baseline !== null,
  });

  const loadSettings = useCallback(async (signal?: { cancelled: boolean }) => {
    try {
      setLoading(true);
      setLoadError(null);
      const response = await api.get<SiteSettingsGetResponse>('/site-settings');
      if (signal?.cancelled) return;

      const mapped = mapApiToForm(response.data);
      setForm(mapped);
      setBaseline(mapped);
    } catch (error: unknown) {
      if (signal?.cancelled) return;

      const message = error instanceof Error ? error.message : 'Unknown error';
      setLoadError(message);
      setForm(null);
      setBaseline(null);
      toast.error('Failed to load home page images: ' + message);
    } finally {
      if (!signal?.cancelled) setLoading(false);
    }
  }, [api]);

  useEffect(() => {
    const signal = { cancelled: false };
    void loadSettings(signal);
    return () => {
      signal.cancelled = true;
    };
  }, [loadSettings]);

  const updateForm = (updater: (current: HomePageImagesConfig) => HomePageImagesConfig) => {
    setForm((prev) => (prev ? updater(prev) : prev));
  };

  const handleSave = async () => {
    if (!form) return;

    try {
      setSaving(true);
      clearAllErrors();
      await api.patch('/site-settings', { homePageConfig: form });
      store.updateSiteSettings({ homePage: form });
      store.updateHomepage(pickHomePageImagesForStore(form));
      await store.fetchFromApi();
      clearDraft();
      setBaseline(form);
      toast.success('Home page images saved');
    } catch (error: unknown) {
      reportSaveError(error, 'Failed to save home page images. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="p-4 lg:p-6 flex items-center justify-center min-h-[40vh]">
        <Loader2 className="animate-spin text-gray-400" size={28} />
      </div>
    );
  }

  if (loadError || !form) {
    return (
      <div className="p-4 lg:p-6">
        <PageHeader
          title="Home Page Images"
          subtitle="Grouped by home page section. Change photos here — not campaign, work, or story content."
        />
        <ErrorMessage
          message={loadError || 'Home page settings could not be loaded.'}
          onRetry={() => void loadSettings()}
        />
      </div>
    );
  }

  return (
    <div className="p-4 lg:p-6 max-w-3xl">
      <PageHeader
        title="Home Page Images"
        subtitle="Grouped by home page section. Change photos here — not campaign, work, or story content."
      />

      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => navigate('/admin/pages')}
          className="inline-flex items-center gap-1.5 text-[12px] text-gray-600 hover:text-gray-900"
        >
          <ArrowLeft size={14} />
          Back to Pages
        </button>
        <button
          type="button"
          onClick={handleSave}
          disabled={saving}
          className="inline-flex items-center gap-1.5 px-4 py-2 bg-brand-yellow hover:bg-[#E0B000] text-brand-black rounded-md text-[12px] font-medium disabled:opacity-60"
        >
          {saving ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
          {saving ? 'Saving...' : 'Save changes'}
        </button>
      </div>

      <AdminFormDraftBanner
        hasDraft={hasDraft}
        draftSavedAt={draftSavedAt}
        onDiscard={discardDraft}
      />

      <FormErrorSummary errors={fieldErrors} />

      <div className="space-y-10">
        {IMAGE_GROUPS.map((group) => (
          <section key={group.id} className="space-y-4">
            <div className="border-b border-gray-100 pb-3">
              <h2 className="text-[13px] font-semibold text-gray-900">{group.title}</h2>
              <p className="text-[11px] text-gray-500 mt-1 leading-relaxed">{group.description}</p>
              {group.note && (
                <p className="text-[11px] text-amber-800/80 bg-amber-50 border border-amber-100 rounded-md px-2.5 py-1.5 mt-2">
                  {group.note}
                </p>
              )}
            </div>
            <div className="space-y-4">
              {group.fields.map((field) => (
                <div key={field.label} className="bg-white border border-gray-100 rounded-lg p-4">
                  <p className="text-[11px] text-gray-500 mb-3">{field.hint}</p>
                  <ImageUploader
                    label={field.label}
                    currentImageUrl={field.getUrl(form)}
                    onChange={(_id, url) => updateForm((current) => field.onChange(current, url))}
                    folder="site"
                  />
                </div>
              ))}
            </div>
          </section>
        ))}
      </div>

      <div className="mt-10 bg-gray-50 border border-gray-100 rounded-lg p-4">
        <h3 className="text-[12px] font-semibold text-gray-800 mb-2">Managed elsewhere (do not edit here)</h3>
        <ul className="space-y-1.5">
          {MANAGED_ELSEWHERE.map((item) => (
            <li key={item.label} className="text-[11px] text-gray-600 flex flex-wrap gap-x-1">
              <span className="font-medium text-gray-700">{item.label}</span>
              <span>→ {item.where}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
