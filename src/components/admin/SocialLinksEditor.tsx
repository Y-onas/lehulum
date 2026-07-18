import { Plus, Trash2 } from 'lucide-react';
import FormField, { fieldInputClass } from '@/components/admin/shared/FormField';
import { SOCIAL_PLATFORM_OPTIONS } from '@/lib/socialLinks';
import type { SocialLinkInput } from '@/lib/api-errors';

type SocialLinksEditorProps = {
  links: SocialLinkInput[];
  onChange: (links: SocialLinkInput[]) => void;
  errors?: Record<string, string>;
};

export default function SocialLinksEditor({ links, onChange, errors = {} }: SocialLinksEditorProps) {
  const updateLink = (index: number, field: keyof SocialLinkInput, value: string) => {
    onChange(
      links.map((link, i) => (i === index ? { ...link, [field]: value } : link)),
    );
  };

  const removeLink = (index: number) => {
    onChange(links.filter((_, i) => i !== index));
  };

  const addLink = () => {
    onChange([...links, { platform: '', url: '' }]);
  };

  return (
    <div className="space-y-3">
      {links.map((link, index) => {
        const platformError = errors[`socialLinks.${index}.platform`];
        const urlError = errors[`socialLinks.${index}.url`];

        return (
          <div key={`${link.platform}-${index}`} className="rounded-lg border border-gray-100 p-3 space-y-3">
            <div className="grid gap-3 md:grid-cols-[180px_minmax(0,1fr)_auto] md:items-end">
              <FormField label="Platform" htmlFor={`social-platform-${index}`} error={platformError}>
                <select
                  id={`social-platform-${index}`}
                  value={link.platform}
                  onChange={(e) => updateLink(index, 'platform', e.target.value)}
                  className={fieldInputClass(Boolean(platformError))}
                >
                  <option value="">Select platform</option>
                  {SOCIAL_PLATFORM_OPTIONS.map((option) => (
                    <option key={option.id} value={option.id}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </FormField>

              <FormField
                label="Profile URL"
                htmlFor={`social-url-${index}`}
                error={urlError}
                hint="Use a full https:// link. These appear in the site footer Connect section."
              >
                <input
                  id={`social-url-${index}`}
                  type="url"
                  value={link.url}
                  onChange={(e) => updateLink(index, 'url', e.target.value)}
                  placeholder="https://www.facebook.com/your-page"
                  className={fieldInputClass(Boolean(urlError))}
                />
              </FormField>

              <button
                type="button"
                onClick={() => removeLink(index)}
                className="inline-flex items-center justify-center rounded-md border border-gray-200 px-3 py-2 text-gray-500 hover:text-red-500 hover:border-red-200 transition-colors"
                aria-label="Remove social link"
              >
                <Trash2 size={16} />
              </button>
            </div>
          </div>
        );
      })}

      <button
        type="button"
        onClick={addLink}
        className="inline-flex items-center gap-1.5 text-[12px] font-medium text-brand-yellow hover:text-[#E0B000]"
      >
        <Plus size={14} />
        Add social link
      </button>
    </div>
  );
}
