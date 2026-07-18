import { useEffect, useState } from 'react';
import { Loader2, Plus, Save, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import PageHeader from '@/components/admin/shared/PageHeader';
import SettingsTabs from '@/components/admin/shared/SettingsTabs';
import { useAdminAPI } from '@/lib/api-client';
import { useCMS } from '@/contexts/CMSContext';
import {
  DEFAULT_FOOTER_LINKS,
  DEFAULT_FOOTER_MARQUEE_WORDS,
  mergeFooterLinks,
  mergeFooterMarqueeWords,
  type FooterLinkRow,
} from '@/lib/footerDefaults';
import type { SiteSettingsApiData, SiteSettingsGetResponse } from '@/lib/siteSettingsApi';

interface FooterFormState {
  footerText: string;
  footerLinks: FooterLinkRow[];
  footerMarqueeWords: string[];
}

function mapApiToForm(data: SiteSettingsApiData): FooterFormState {
  return {
    footerText: data.footer_text || '',
    footerLinks: mergeFooterLinks(data.footer_links),
    footerMarqueeWords: mergeFooterMarqueeWords(data.footer_marquee_words),
  };
}

const inputClass =
  'w-full px-3 py-2 border border-gray-200 rounded-md text-[12px] outline-none focus:border-brand-yellow';

export default function SettingsFooter() {
  const api = useAdminAPI();
  const { store, refresh } = useCMS();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState<FooterFormState>({
    footerText: '',
    footerLinks: DEFAULT_FOOTER_LINKS.map((link) => ({ ...link })),
    footerMarqueeWords: [...DEFAULT_FOOTER_MARQUEE_WORDS],
  });

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        setLoading(true);
        const response = await api.get<SiteSettingsGetResponse>('/site-settings');
        if (!cancelled) setForm(mapApiToForm(response.data));
      } catch (error: unknown) {
        if (!cancelled) {
          toast.error(error instanceof Error ? error.message : 'Could not load footer settings');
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

  const handleSave = async () => {
    const footerLinks = form.footerLinks
      .map((link) => ({ label: link.label.trim(), href: link.href.trim() }))
      .filter((link) => link.label && link.href);

    if (footerLinks.length === 0) {
      toast.error('Add at least one Explore link for the footer.');
      return;
    }

    const footerMarqueeWords = form.footerMarqueeWords.map((word) => word.trim()).filter(Boolean);
    if (footerMarqueeWords.length === 0) {
      toast.error('Add at least one marquee word for the footer.');
      return;
    }

    setSaving(true);
    try {
      await api.patch('/site-settings', {
        footerText: form.footerText.trim(),
        footerLinks,
        footerMarqueeWords,
      });
      store.updateSiteSettings({
        footerText: form.footerText.trim(),
        footerLinks,
        footerMarqueeWords,
      });
      await store.fetchFromApi();
      refresh();
      toast.success('Footer settings saved');
    } catch (error: unknown) {
      toast.error(error instanceof Error ? error.message : 'Could not save footer settings');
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

  return (
    <div className="p-4 lg:p-6 max-w-4xl">
      <PageHeader
        title="Footer Settings"
        subtitle="Manage the public site footer — Explore links, marquee, and copyright line."
      />
      <SettingsTabs activePath="/admin/settings/footer" />

      <div className="bg-white rounded-lg border border-gray-100 p-5 space-y-6">
        <section>
          <label className="block text-[12px] font-medium text-gray-700 mb-1.5">
            Copyright line
          </label>
          <p className="text-[11px] text-gray-500 mb-2">
            Shown at the bottom of every page. Leave blank to use the default with your organization
            name.
          </p>
          <input
            type="text"
            value={form.footerText}
            onChange={(e) => setForm((prev) => ({ ...prev, footerText: e.target.value }))}
            placeholder={`© ${new Date().getFullYear()} Lehulum Pan-African Health Support. All rights reserved.`}
            className={inputClass}
          />
        </section>

        <section>
          <div className="flex items-center justify-between mb-1.5">
            <div>
              <label className="block text-[12px] font-medium text-gray-700">Explore links</label>
              <p className="text-[11px] text-gray-500 mt-0.5">
                Second column in the footer (&quot;Explore&quot;).
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                setForm((prev) => ({
                  ...prev,
                  footerLinks: [...prev.footerLinks, { label: '', href: '' }],
                }))
              }
              className="flex items-center gap-1 text-[11px] text-brand-yellow hover:text-[#E0B000]"
            >
              <Plus size={12} />
              <span>Add link</span>
            </button>
          </div>
          {form.footerLinks.map((link, index) => (
            <div key={index} className="flex gap-2 mb-2">
              <input
                type="text"
                value={link.label}
                onChange={(e) => {
                  const next = [...form.footerLinks];
                  next[index] = { ...next[index], label: e.target.value };
                  setForm((prev) => ({ ...prev, footerLinks: next }));
                }}
                placeholder="Label"
                className={`flex-1 ${inputClass}`}
              />
              <input
                type="text"
                value={link.href}
                onChange={(e) => {
                  const next = [...form.footerLinks];
                  next[index] = { ...next[index], href: e.target.value };
                  setForm((prev) => ({ ...prev, footerLinks: next }));
                }}
                placeholder="/our-work"
                className={`flex-1 ${inputClass}`}
              />
              <button
                type="button"
                onClick={() =>
                  setForm((prev) => ({
                    ...prev,
                    footerLinks: prev.footerLinks.filter((_, i) => i !== index),
                  }))
                }
                className="p-2 text-gray-400 hover:text-red-500 transition-colors"
                aria-label="Remove link"
              >
                <Trash2 size={14} />
              </button>
            </div>
          ))}
        </section>

        <section>
          <div className="flex items-center justify-between mb-1.5">
            <div>
              <label className="block text-[12px] font-medium text-gray-700">Marquee words</label>
              <p className="text-[11px] text-gray-500 mt-0.5">
                Large scrolling words at the very bottom of the footer.
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                setForm((prev) => ({
                  ...prev,
                  footerMarqueeWords: [...prev.footerMarqueeWords, ''],
                }))
              }
              className="flex items-center gap-1 text-[11px] text-brand-yellow hover:text-[#E0B000]"
            >
              <Plus size={12} />
              <span>Add word</span>
            </button>
          </div>
          {form.footerMarqueeWords.map((word, index) => (
            <div key={index} className="flex gap-2 mb-2">
              <input
                type="text"
                value={word}
                onChange={(e) => {
                  const next = [...form.footerMarqueeWords];
                  next[index] = e.target.value;
                  setForm((prev) => ({ ...prev, footerMarqueeWords: next }));
                }}
                placeholder="Word or phrase"
                className={`flex-1 ${inputClass}`}
              />
              <button
                type="button"
                onClick={() =>
                  setForm((prev) => ({
                    ...prev,
                    footerMarqueeWords: prev.footerMarqueeWords.filter((_, i) => i !== index),
                  }))
                }
                className="p-2 text-gray-400 hover:text-red-500 transition-colors"
                aria-label="Remove word"
              >
                <Trash2 size={14} />
              </button>
            </div>
          ))}
        </section>

        <p className="text-[11px] text-gray-500">
          Logo, organization name, contact details, and social links are edited under Settings →
          Overview (social) and organization fields on About/Contact pages.
        </p>

        <div className="pt-3 border-t border-gray-100">
          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className="flex items-center gap-1.5 px-4 py-2 bg-brand-yellow hover:bg-[#E0B000] text-brand-black text-[12px] font-medium rounded-md transition-colors disabled:opacity-60"
          >
            {saving ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
            <span>{saving ? 'Saving...' : 'Save changes'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
