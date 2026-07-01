import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import { ArrowLeft, Loader2, Save } from 'lucide-react';
import { toast } from 'sonner';
import PageHeader from '@/components/admin/shared/PageHeader';
import AdminFormDraftBanner from '@/components/admin/shared/AdminFormDraftBanner';
import ImageUploader from '@/components/admin/ImageUploader';
import ContactPageView, { type ContactFormState } from '@/components/shared/ContactPageView';
import { useAdminAPI } from '@/lib/api-client';
import FormErrorSummary from '@/components/admin/shared/FormErrorSummary';
import { useAdminFormErrors } from '@/hooks/useAdminFormErrors';
import { useAdminFormDraft } from '@/hooks/useAdminFormDraft';
import { emailField, requiredField } from '@/lib/admin-form';
import { useCMS } from '@/contexts/CMSContext';
import {
  DEFAULT_CONTACT_PAGE_CONFIG,
  mergeContactPageConfig,
} from '@/lib/contactPageDefaults';
import type { ContactPageConfig } from '@/types/content';

interface ContactForm {
  orgName: string;
  motto: string;
  tagline: string;
  contactEmail: string;
  phone: string;
  address: string;
  contactPage: ContactPageConfig;
}

const PREVIEW_FORM: ContactFormState = {
  name: 'Sample visitor',
  email: 'visitor@example.com',
  phone: '',
  location: 'Addis Ababa',
  address: '',
  message: 'This is a preview of the contact form visitors will use.',
  type: 'contact',
};

function mapApiToForm(data: any): ContactForm {
  return {
    orgName: data.organization_name || '',
    motto: data.motto || '',
    tagline: data.tagline || '',
    contactEmail: data.email || '',
    phone: data.phone || '',
    address: data.address || '',
    contactPage: mergeContactPageConfig(data.contact_page_config),
  };
}

const inputClass =
  'w-full px-3 py-2 border border-gray-200 rounded-md text-[12px] outline-none focus:border-brand-yellow';

function FieldLabel({ children, hint }: { children: React.ReactNode; hint?: string }) {
  return (
    <div className="mb-1.5">
      <label className="block text-[12px] font-medium text-gray-700">{children}</label>
      {hint && <p className="text-[11px] text-gray-500 mt-0.5">{hint}</p>}
    </div>
  );
}

export default function ContactPageEditor() {
  const api = useAdminAPI();
  const navigate = useNavigate();
  const { store } = useCMS();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState<ContactForm | null>(null);
  const [baseline, setBaseline] = useState<ContactForm | null>(null);
  const [previewForm, setPreviewForm] = useState<ContactFormState>(PREVIEW_FORM);
  const { fieldErrors, clearAllErrors, setErrors, reportSaveError } = useAdminFormErrors();

  const { draftSavedAt, hasDraft, discardDraft, clearDraft } = useAdminFormDraft({
    draftId: 'contact-page',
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
          toast.error('Failed to load contact page: ' + error.message);
          const fallback: ContactForm = {
            orgName: 'Lehulum Pan-African Health Support',
            motto: 'African for African',
            tagline: 'Access to Excellence',
            contactEmail: 'contact@healingvoices.org',
            phone: '+251 911 000 000',
            address: 'Africa-wide operations',
            contactPage: { ...DEFAULT_CONTACT_PAGE_CONFIG },
          };
          setForm(fallback);
          setBaseline(fallback);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void load();
    return () => {
      cancelled = true;
    };
  }, [api]);

  const updateContactPage = (patch: Partial<ContactPageConfig>) => {
    setForm((prev) =>
      prev ? { ...prev, contactPage: { ...prev.contactPage, ...patch } } : prev
    );
  };

  const handleSave = async () => {
    if (!form) return;

    const errors: Record<string, string> = {};
    const orgError = requiredField(form.orgName, 'Organization name');
    if (orgError) errors.organizationName = orgError;
    const emailErr = emailField(form.contactEmail, true);
    if (emailErr) errors.email = emailErr;

    if (Object.keys(errors).length > 0) {
      setErrors(errors);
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
        email: form.contactEmail,
        phone: form.phone,
        address: form.address,
        contactPageConfig: form.contactPage,
      });
      store.updateSiteSettings({
        orgName: form.orgName,
        motto: form.motto,
        tagline: form.tagline,
        contactEmail: form.contactEmail,
        phone: form.phone,
        address: form.address,
        contactPage: form.contactPage,
      });
      await store.fetchFromApi();
      clearDraft();
      setBaseline(form);
      toast.success('Contact page saved');
    } catch (error: unknown) {
      reportSaveError(error, 'Failed to save contact page. Please review the form and try again.');
    } finally {
      setSaving(false);
    }
  };

  if (loading || !form) {
    return (
      <div className="p-4 lg:p-6 flex items-center justify-center min-h-[40vh]">
        <Loader2 className="animate-spin text-gray-400" size={28} />
      </div>
    );
  }

  return (
    <div className="p-4 lg:p-6 max-w-6xl">
      <PageHeader
        title="Contact Page"
        subtitle="Edit the public Contact page — same layout and form visitors see on /contact."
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
          className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-brand-yellow text-brand-black text-[12px] font-medium hover:opacity-90 disabled:opacity-60"
        >
          <Save size={14} />
          {saving ? 'Saving...' : 'Save Contact Page'}
        </button>
      </div>

      <AdminFormDraftBanner
        className="mb-4"
        draftSavedAt={draftSavedAt}
        hasDraft={hasDraft}
        onDiscard={discardDraft}
      />

      <div className="grid xl:grid-cols-2 gap-6 items-start">
        <FormErrorSummary errors={fieldErrors} className="xl:col-span-2" />
        <div className="space-y-6">
          <section className="bg-white rounded-lg border border-gray-100 p-5 space-y-4">
            <h2 className="text-sm font-semibold text-gray-800">Hero</h2>
            <div>
              <FieldLabel hint="Background image on the contact hero">Hero image</FieldLabel>
              <ImageUploader
                value=""
                label="Hero image"
                currentImageUrl={form.contactPage.heroImage}
                onChange={(_id, url) => updateContactPage({ heroImage: url })}
              />
            </div>
            <div>
              <FieldLabel hint="Leave blank to use “Contact with [highlight]”">Full hero title (optional)</FieldLabel>
              <input
                type="text"
                value={form.contactPage.heroTitle}
                onChange={(e) => updateContactPage({ heroTitle: e.target.value })}
                className={inputClass}
                placeholder="Contact with Lehulum"
              />
            </div>
            <div>
              <FieldLabel hint="Yellow word in the hero — defaults to first word of organization name">
                Hero highlight
              </FieldLabel>
              <input
                type="text"
                value={form.contactPage.heroHighlight}
                onChange={(e) => updateContactPage({ heroHighlight: e.target.value })}
                className={inputClass}
                placeholder="Lehulum"
              />
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <FieldLabel>Motto</FieldLabel>
                <input
                  type="text"
                  value={form.motto}
                  onChange={(e) => setForm((f) => (f ? { ...f, motto: e.target.value } : f))}
                  className={inputClass}
                />
              </div>
              <div>
                <FieldLabel>Tagline</FieldLabel>
                <input
                  type="text"
                  value={form.tagline}
                  onChange={(e) => setForm((f) => (f ? { ...f, tagline: e.target.value } : f))}
                  className={inputClass}
                />
              </div>
            </div>
          </section>

          <section className="bg-white rounded-lg border border-gray-100 p-5 space-y-4">
            <h2 className="text-sm font-semibold text-gray-800">Intro</h2>
            <div>
              <FieldLabel>Section label</FieldLabel>
              <input
                type="text"
                value={form.contactPage.sectionLabel}
                onChange={(e) => updateContactPage({ sectionLabel: e.target.value })}
                className={inputClass}
              />
            </div>
            <div>
              <FieldLabel>Heading</FieldLabel>
              <input
                type="text"
                value={form.contactPage.heading}
                onChange={(e) => updateContactPage({ heading: e.target.value })}
                className={inputClass}
              />
            </div>
            <div>
              <FieldLabel>Intro paragraph</FieldLabel>
              <textarea
                value={form.contactPage.intro}
                onChange={(e) => updateContactPage({ intro: e.target.value })}
                rows={4}
                className={`${inputClass} resize-y`}
              />
            </div>
          </section>

          <section className="bg-white rounded-lg border border-gray-100 p-5 space-y-4">
            <h2 className="text-sm font-semibold text-gray-800">Contact details</h2>
            <div>
              <FieldLabel>Organization name</FieldLabel>
              <input
                type="text"
                value={form.orgName}
                onChange={(e) => setForm((f) => (f ? { ...f, orgName: e.target.value } : f))}
                className={inputClass}
              />
            </div>
            <div>
              <FieldLabel>Address</FieldLabel>
              <textarea
                value={form.address}
                onChange={(e) => setForm((f) => (f ? { ...f, address: e.target.value } : f))}
                rows={2}
                className={`${inputClass} resize-y`}
              />
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <FieldLabel>Phone</FieldLabel>
                <input
                  type="text"
                  value={form.phone}
                  onChange={(e) => setForm((f) => (f ? { ...f, phone: e.target.value } : f))}
                  className={inputClass}
                />
              </div>
              <div>
                <FieldLabel>Email</FieldLabel>
                <input
                  type="email"
                  value={form.contactEmail}
                  onChange={(e) =>
                    setForm((f) => (f ? { ...f, contactEmail: e.target.value } : f))
                  }
                  className={inputClass}
                />
              </div>
            </div>
            <div>
              <FieldLabel>Info card note</FieldLabel>
              <textarea
                value={form.contactPage.infoNote}
                onChange={(e) => updateContactPage({ infoNote: e.target.value })}
                rows={3}
                className={`${inputClass} resize-y`}
              />
            </div>
          </section>
        </div>

        <section className="bg-white rounded-lg border border-gray-100 overflow-hidden xl:sticky xl:top-6">
          <div className="px-4 py-3 border-b border-gray-100 bg-gray-50/80">
            <p className="text-[12px] font-semibold text-gray-700">Live preview</p>
            <p className="text-[11px] text-gray-500">Same contact form layout as the public page</p>
          </div>
          <div className="max-h-[calc(100vh-8rem)] overflow-y-auto bg-white pointer-events-none select-none">
            <ContactPageView
              orgName={form.orgName}
              motto={form.motto}
              tagline={form.tagline}
              contactEmail={form.contactEmail}
              phone={form.phone}
              address={form.address}
              contactPage={form.contactPage}
              form={previewForm}
              onFormChange={(patch) => setPreviewForm((prev) => ({ ...prev, ...patch }))}
              preview
            />
          </div>
        </section>
      </div>
    </div>
  );
}
