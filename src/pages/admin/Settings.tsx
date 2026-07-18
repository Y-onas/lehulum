import { useEffect, useState } from 'react';
import { Loader2, Save } from 'lucide-react';
import { toast } from 'sonner';
import PageHeader from '@/components/admin/shared/PageHeader';
import SettingsTabs from '@/components/admin/shared/SettingsTabs';
import { useAdminAPI } from '@/lib/api-client';
import { validateSocialLinks, type SocialLinkInput } from '@/lib/api-errors';
import { getSocialPlatformLabel, mergeSocialLinkRows, socialLinksToRecord } from '@/lib/socialLinks';
import type { SiteSettingsGetResponse } from '@/lib/siteSettingsApi';
import { useCMS } from '@/contexts/CMSContext';

export default function Settings() {
  const api = useAdminAPI();
  const { store, refresh } = useCMS();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [socialLinks, setSocialLinks] = useState<SocialLinkInput[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    const loadSettings = async () => {
      setLoading(true);
      try {
        const response = await api.get<SiteSettingsGetResponse>('/site-settings');
        setSocialLinks(mergeSocialLinkRows(response.data?.social_links));
      } catch (error: unknown) {
        toast.error(error instanceof Error ? error.message : 'Could not load settings');
      } finally {
        setLoading(false);
      }
    };

    loadSettings();
  }, [api]);

  const handleSave = async () => {
    const nextErrors = validateSocialLinks(socialLinks, { allowEmptyUrls: true });
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      toast.error('Fix the social link URLs before saving');
      return;
    }

    setSaving(true);
    try {
      await api.patch('/site-settings', {
        socialLinks: socialLinksToRecord(socialLinks),
      });
      await store.fetchFromApi();
      refresh();
      toast.success('Social links saved');
    } catch (error: unknown) {
      toast.error(error instanceof Error ? error.message : 'Could not save settings');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="p-4 lg:p-6 max-w-4xl">
      <PageHeader title="Settings" subtitle="System configuration hub" />
      <SettingsTabs activePath="/admin/settings" />

      <div className="bg-white rounded-lg border border-gray-100 p-5 space-y-5">
        <div>
          <label className="block text-[12px] font-medium text-gray-700 mb-1.5">Social Media Links</label>
          <p className="text-[11px] text-gray-400 mb-3">
            Paste each platform link exactly as copied (TikTok, Facebook, etc.). Query parameters and
            different URL formats are kept as you enter them.
          </p>

          {loading ? (
            <div className="flex items-center gap-2 text-[12px] text-gray-500 py-4">
              <Loader2 size={16} className="animate-spin" />
              Loading social links...
            </div>
          ) : (
            socialLinks.map((link, index) => (
              <div key={link.platform} className="mb-2">
                <div className="flex gap-2">
                  <span className="px-2.5 py-2 bg-gray-50 border border-gray-200 rounded-md text-[12px] text-gray-500 w-28 shrink-0">
                    {getSocialPlatformLabel(link.platform)}
                  </span>
                  <input
                    type="text"
                    value={link.url}
                    onChange={(e) => {
                      const next = [...socialLinks];
                      next[index] = { ...next[index], url: e.target.value };
                      setSocialLinks(next);
                    }}
                    placeholder="Paste profile or page link (optional)"
                    className={`flex-1 px-3 py-2 border rounded-md text-[12px] outline-none focus:border-brand-yellow ${
                      errors[`socialLinks.${index}.url`] ? 'border-red-400' : 'border-gray-200'
                    }`}
                  />
                </div>
                {errors[`socialLinks.${index}.url`] && (
                  <p className="text-[11px] text-red-600 mt-1 ml-[7.5rem]">
                    {errors[`socialLinks.${index}.url`]}
                  </p>
                )}
              </div>
            ))
          )}

        </div>

        <div className="pt-3 border-t border-gray-100">
          <button
            type="button"
            onClick={handleSave}
            disabled={loading || saving}
            className="flex items-center gap-1.5 px-4 py-2 bg-brand-yellow hover:bg-[#E0B000] disabled:opacity-60 text-brand-black text-[12px] font-medium rounded-md transition-colors"
          >
            {saving ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
            <span>{saving ? 'Saving...' : 'Save Changes'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
