import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import { Loader2, Plus, Save, Trash2, ArrowLeft } from 'lucide-react';
import { toast } from 'sonner';
import PageHeader from '@/components/admin/shared/PageHeader';
import AdminFormDraftBanner from '@/components/admin/shared/AdminFormDraftBanner';
import ImageUploader from '@/components/admin/ImageUploader';
import { useAdminAPI } from '@/lib/api-client';
import FormErrorSummary from '@/components/admin/shared/FormErrorSummary';
import { useAdminFormErrors } from '@/hooks/useAdminFormErrors';
import { useAdminFormDraft } from '@/hooks/useAdminFormDraft';
import { requiredField } from '@/lib/admin-form';
import AboutPageView from '@/components/shared/AboutPageView';
import { useCMS, useHomepage } from '@/contexts/CMSContext';
import { DEFAULT_ABOUT_PAGE_CONFIG, mergeAboutPageConfig } from '@/lib/aboutPageDefaults';
import type { AboutPageConfig } from '@/types/content';

interface AboutFormState {
  orgName: string;
  motto: string;
  tagline: string;
  mission: string;
  vision: string;
  aboutHistory: string;
  values: string[];
  aboutPage: AboutPageConfig;
}

function mapApiToForm(data: any): AboutFormState {
  const aboutPage = mergeAboutPageConfig(data.about_page_config);
  return {
    orgName: data.organization_name || '',
    motto: data.motto || '',
    tagline: data.tagline || '',
    mission: data.mission_statement || '',
    vision: data.vision || '',
    aboutHistory: data.about_history || '',
    values: Array.isArray(data.values) ? [...data.values] : [],
    aboutPage,
  };
}

function FieldLabel({ children, hint }: { children: React.ReactNode; hint?: string }) {
  return (
    <div className="mb-1.5">
      <label className="block text-[12px] font-medium text-gray-700">{children}</label>
      {hint && <p className="text-[11px] text-gray-500 mt-0.5">{hint}</p>}
    </div>
  );
}

const inputClass =
  'w-full px-3 py-2 border border-gray-200 rounded-md text-[12px] outline-none focus:border-brand-yellow';

export default function AboutPageEditor() {
  const api = useAdminAPI();
  const navigate = useNavigate();
  const { store } = useCMS();
  const homepage = useHomepage();
  const impactStats = homepage.impactStats?.slice(0, 3) || [];
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState<AboutFormState | null>(null);
  const [baseline, setBaseline] = useState<AboutFormState | null>(null);
  const { fieldErrors, clearAllErrors, setErrors, reportSaveError } = useAdminFormErrors();

  const { draftSavedAt, hasDraft, discardDraft, clearDraft } = useAdminFormDraft({
    draftId: 'about-page',
    data: form ?? baseline ?? mapApiToForm({}),
    setData: setForm,
    baseline,
    ready: !loading && form !== null && baseline !== null,
  });

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        setLoading(true);
        const response = await api.get<{ success: boolean; data: any }>('/site-settings');
        if (!cancelled) {
          const mapped = mapApiToForm(response.data);
          setForm(mapped);
          setBaseline(mapped);
        }
      } catch (error: any) {
        if (!cancelled) {
          toast.error('Failed to load about page content: ' + error.message);
          const fallback: AboutFormState = {
            orgName: 'Lehulum Pan-African Health Support',
            motto: 'African for African',
            tagline: 'Access to Excellence',
            mission:
              'To bring specialist ENT care to underserved communities across Africa — with dignity, transparency, and medical excellence.',
            vision:
              'An Africa where no person suffers from untreated ear, nose, or throat conditions because of distance, cost, or lack of specialists.',
            aboutHistory:
              'Lehulum Pan-African Health Support was founded by African health professionals who saw how ENT conditions — especially hearing loss — go untreated in rural and peri-urban communities. What began as occasional screening trips has grown into mobile clinics, surgical camps, and training programs across multiple regions.',
            values: [
              'Patient dignity',
              'Medical integrity',
              'Community partnership',
              'Transparency',
              'Sustainable access',
            ],
            aboutPage: { ...DEFAULT_ABOUT_PAGE_CONFIG },
          };
          setForm(fallback);
          setBaseline(fallback);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    void load();
    return () => {
      cancelled = true;
    };
  }, [api]);

  const updateAboutPage = (patch: Partial<AboutPageConfig>) => {
    setForm((prev) =>
      prev ? { ...prev, aboutPage: { ...prev.aboutPage, ...patch } } : prev
    );
  };

  const handleSave = async () => {
    if (!form) return;

    const orgError = requiredField(form.orgName, 'Organization name');
    if (orgError) {
      setErrors({ organizationName: orgError });
      toast.error('Please fix the highlighted fields before saving.');
      return;
    }

    try {
      setSaving(true);
      clearAllErrors();
      await api.patch('/site-settings', {
        organizationName: form.orgName,
        motto: form.motto,
        tagline: form.tagline,
        missionStatement: form.mission,
        vision: form.vision,
        aboutHistory: form.aboutHistory,
        values: form.values.filter((v) => v.trim()),
        aboutPageConfig: form.aboutPage,
      });
      store.updateSiteSettings({
        orgName: form.orgName,
        motto: form.motto,
        tagline: form.tagline,
        mission: form.mission,
        vision: form.vision,
        aboutHistory: form.aboutHistory,
        values: form.values.filter((v) => v.trim()),
        aboutPage: form.aboutPage,
      });
      store.updateHomepage({
        aboutHeading: form.aboutPage.storyHeading,
        aboutBody: form.aboutPage.aboutBody,
        aboutImage: form.aboutPage.aboutImage,
      });
      await store.fetchFromApi();
      clearDraft();
      setBaseline(form);
      toast.success('About page content saved');
    } catch (error: unknown) {
      reportSaveError(error, 'Failed to save about page. Please review the form and try again.');
    } finally {
      setSaving(false);
    }
  };

  if (loading || !form) {
    return (
      <div className="p-4 lg:p-6 max-w-4xl flex items-center justify-center min-h-[40vh]">
        <Loader2 className="animate-spin text-gray-400" size={28} />
      </div>
    );
  }

  return (
    <div className="p-4 lg:p-6 max-w-6xl">
      <PageHeader
        title="About Page"
        subtitle="Edit the public About page — same layout visitors see on /about."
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
          onClick={() => void handleSave()}
          disabled={saving}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-brand-yellow text-brand-black text-[12px] font-medium hover:opacity-90 disabled:opacity-60"
        >
          {saving ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
          <span>{saving ? 'Saving…' : 'Save About Page'}</span>
        </button>
      </div>

      <AdminFormDraftBanner
        className="mb-4"
        draftSavedAt={draftSavedAt}
        hasDraft={hasDraft}
        onDiscard={discardDraft}
      />

      <div className="grid xl:grid-cols-2 gap-6 items-start">
        <div className="space-y-6">
        <FormErrorSummary errors={fieldErrors} />
        <section className="bg-white rounded-lg border border-gray-100 p-5 space-y-4">
          <h2 className="text-sm font-semibold text-gray-800">Hero</h2>
          <div>
            <FieldLabel hint="Small label above the page title">Section label</FieldLabel>
            <input
              type="text"
              value={form.aboutPage.heroLabel}
              onChange={(e) => updateAboutPage({ heroLabel: e.target.value })}
              className={inputClass}
            />
          </div>
          <div>
            <FieldLabel hint="Leave blank to use “About” plus the first word of the organization name">
              Page title
            </FieldLabel>
            <input
              type="text"
              value={form.aboutPage.heroTitle}
              onChange={(e) => updateAboutPage({ heroTitle: e.target.value })}
              placeholder={`About ${form.orgName.split(' ')[0] || 'Lehulum'}`}
              className={inputClass}
            />
          </div>
          <div>
            <FieldLabel>Organization name</FieldLabel>
            <input
              type="text"
              value={form.orgName}
              onChange={(e) => setForm({ ...form, orgName: e.target.value })}
              className={inputClass}
            />
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <FieldLabel>Motto</FieldLabel>
              <input
                type="text"
                value={form.motto}
                onChange={(e) => setForm({ ...form, motto: e.target.value })}
                className={inputClass}
              />
            </div>
            <div>
              <FieldLabel>Tagline</FieldLabel>
              <input
                type="text"
                value={form.tagline}
                onChange={(e) => setForm({ ...form, tagline: e.target.value })}
                className={inputClass}
              />
            </div>
          </div>
          <div>
            <FieldLabel hint="Shown in the hero subtitle. Leave “Hero intro override” blank to combine motto, tagline, and intro automatically.">
              Intro paragraph
            </FieldLabel>
            <textarea
              value={form.aboutPage.aboutBody}
              onChange={(e) => updateAboutPage({ aboutBody: e.target.value })}
              rows={4}
              className={`${inputClass} resize-y`}
            />
          </div>
          <div>
            <FieldLabel hint="Optional. Replaces the automatic motto — tagline — intro combination.">
              Hero intro override
            </FieldLabel>
            <textarea
              value={form.aboutPage.heroIntro}
              onChange={(e) => updateAboutPage({ heroIntro: e.target.value })}
              rows={2}
              placeholder="Leave blank to auto-build from motto, tagline, and intro"
              className={`${inputClass} resize-y`}
            />
          </div>
          <ImageUploader
            label="Hero / story image"
            currentImageUrl={form.aboutPage.aboutImage}
            onChange={(_id, url) => updateAboutPage({ aboutImage: url })}
            folder="site"
          />
        </section>

        <section className="bg-white rounded-lg border border-gray-100 p-5 space-y-4">
          <h2 className="text-sm font-semibold text-gray-800">Mission &amp; Vision</h2>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <FieldLabel>Mission title</FieldLabel>
              <input
                type="text"
                value={form.aboutPage.missionTitle}
                onChange={(e) => updateAboutPage({ missionTitle: e.target.value })}
                className={inputClass}
              />
            </div>
            <div>
              <FieldLabel>Vision title</FieldLabel>
              <input
                type="text"
                value={form.aboutPage.visionTitle}
                onChange={(e) => updateAboutPage({ visionTitle: e.target.value })}
                className={inputClass}
              />
            </div>
          </div>
          <div>
            <FieldLabel>Mission statement</FieldLabel>
            <textarea
              value={form.mission}
              onChange={(e) => setForm({ ...form, mission: e.target.value })}
              rows={4}
              className={`${inputClass} resize-y`}
            />
          </div>
          <div>
            <FieldLabel>Vision statement</FieldLabel>
            <textarea
              value={form.vision}
              onChange={(e) => setForm({ ...form, vision: e.target.value })}
              rows={4}
              className={`${inputClass} resize-y`}
            />
          </div>
        </section>

        <section className="bg-white rounded-lg border border-gray-100 p-5 space-y-4">
          <h2 className="text-sm font-semibold text-gray-800">Impact section</h2>
          <div>
            <FieldLabel hint="Stats are calculated automatically from your work and stories.">
              Section title
            </FieldLabel>
            <input
              type="text"
              value={form.aboutPage.impactSectionTitle}
              onChange={(e) => updateAboutPage({ impactSectionTitle: e.target.value })}
              className={inputClass}
            />
          </div>
        </section>

        <section className="bg-white rounded-lg border border-gray-100 p-5 space-y-4">
          <h2 className="text-sm font-semibold text-gray-800">Our story</h2>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <FieldLabel>Section label</FieldLabel>
              <input
                type="text"
                value={form.aboutPage.storySectionLabel}
                onChange={(e) => updateAboutPage({ storySectionLabel: e.target.value })}
                className={inputClass}
              />
            </div>
            <div>
              <FieldLabel>Heading</FieldLabel>
              <input
                type="text"
                value={form.aboutPage.storyHeading}
                onChange={(e) => updateAboutPage({ storyHeading: e.target.value })}
                className={inputClass}
              />
            </div>
          </div>
          <div>
            <FieldLabel>Story body</FieldLabel>
            <textarea
              value={form.aboutHistory}
              onChange={(e) => setForm({ ...form, aboutHistory: e.target.value })}
              rows={6}
              className={`${inputClass} resize-y`}
            />
          </div>
        </section>

        <section className="bg-white rounded-lg border border-gray-100 p-5 space-y-4">
          <h2 className="text-sm font-semibold text-gray-800">Values</h2>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <FieldLabel>Section label</FieldLabel>
              <input
                type="text"
                value={form.aboutPage.valuesSectionLabel}
                onChange={(e) => updateAboutPage({ valuesSectionLabel: e.target.value })}
                className={inputClass}
              />
            </div>
            <div>
              <FieldLabel>Heading</FieldLabel>
              <input
                type="text"
                value={form.aboutPage.valuesHeading}
                onChange={(e) => updateAboutPage({ valuesHeading: e.target.value })}
                className={inputClass}
              />
            </div>
          </div>
          <div>
            <div className="flex items-center justify-between mb-2">
              <FieldLabel>Value cards</FieldLabel>
              <button
                type="button"
                onClick={() => setForm({ ...form, values: [...form.values, ''] })}
                className="flex items-center gap-1 text-[11px] text-brand-yellow hover:text-[#E0B000]"
              >
                <Plus size={12} />
                Add value
              </button>
            </div>
            {form.values.map((value, index) => (
              <div key={index} className="flex gap-2 mb-2">
                <input
                  type="text"
                  value={value}
                  onChange={(e) => {
                    const next = [...form.values];
                    next[index] = e.target.value;
                    setForm({ ...form, values: next });
                  }}
                  className={`flex-1 ${inputClass}`}
                />
                <button
                  type="button"
                  onClick={() =>
                    setForm({
                      ...form,
                      values: form.values.filter((_, i) => i !== index),
                    })
                  }
                  className="p-2 text-gray-400 hover:text-red-500"
                  aria-label="Remove value"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
          </div>
        </section>

        <section className="bg-white rounded-lg border border-gray-100 p-5 space-y-4">
          <h2 className="text-sm font-semibold text-gray-800">Call to action buttons</h2>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <FieldLabel>Team button label</FieldLabel>
              <input
                type="text"
                value={form.aboutPage.ctaTeamLabel}
                onChange={(e) => updateAboutPage({ ctaTeamLabel: e.target.value })}
                className={inputClass}
              />
            </div>
            <div>
              <FieldLabel>Team button link</FieldLabel>
              <input
                type="text"
                value={form.aboutPage.ctaTeamLink}
                onChange={(e) => updateAboutPage({ ctaTeamLink: e.target.value })}
                className={inputClass}
              />
            </div>
            <div>
              <FieldLabel>Support button label</FieldLabel>
              <input
                type="text"
                value={form.aboutPage.ctaSupportLabel}
                onChange={(e) => updateAboutPage({ ctaSupportLabel: e.target.value })}
                className={inputClass}
              />
            </div>
            <div>
              <FieldLabel>Support button link</FieldLabel>
              <input
                type="text"
                value={form.aboutPage.ctaSupportLink}
                onChange={(e) => updateAboutPage({ ctaSupportLink: e.target.value })}
                className={inputClass}
              />
            </div>
          </div>
        </section>
        </div>

        <section className="bg-white rounded-lg border border-gray-100 overflow-hidden xl:sticky xl:top-6">
          <div className="px-4 py-3 border-b border-gray-100 bg-gray-50/80">
            <p className="text-[12px] font-semibold text-gray-700">Live preview</p>
            <p className="text-[11px] text-gray-500">Scaled layout — open /about for full desktop view</p>
          </div>
          <div className="max-h-[calc(100vh-8rem)] overflow-y-auto overflow-x-hidden bg-white">
            <AboutPageView
              orgName={form.orgName}
              motto={form.motto}
              tagline={form.tagline}
              mission={form.mission}
              vision={form.vision}
              aboutHistory={form.aboutHistory}
              values={form.values.filter((v) => v.trim())}
              aboutPage={form.aboutPage}
              impactStats={impactStats}
              preview
            />
          </div>
        </section>
      </div>
    </div>
  );
}
