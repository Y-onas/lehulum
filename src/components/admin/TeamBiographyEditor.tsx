import { ArrowLeft, Eye } from 'lucide-react';
import { parseBioSections } from '@/lib/format';
import {
  BioSectionBlocks,
  BioSectionHeading,
  SUGGESTED_BIO_HEADINGS,
} from '@/components/shared/TeamBioContent';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';

const BIO_PLACEHOLDER = `## Overview
Short introduction — about 5–6 lines max.

> "Specialist care should reach every community, not only those close to a hospital."

A Life Dedicated to ENT Care
Paragraph about dedication and mission.

Building a Center of Excellence
Paragraph about clinical standards.

Training the Next Generation
Paragraph about teaching.

Innovation and Research
Paragraph about research.

Global Recognition
Paragraph about awards.

A Vision for the Future
Closing goals.`;

type TeamBiographyEditorProps = {
  bio: string;
  memberName?: string;
  onChange: (bio: string) => void;
  onClose: () => void;
};

export function TeamBiographyPreview({ bio }: { bio: string }) {
  const sections = parseBioSections(bio);

  if (!bio.trim()) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[280px] text-center px-6">
        <Eye size={32} className="text-gray-300 mb-3" />
        <p className="text-sm text-gray-500">Start typing to see how the profile will look.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {sections.map((section, index) => (
        <section
          key={`${section.heading}-${index}`}
          className={`rounded-3xl border p-6 md:p-8 ${
            index % 2 === 0
              ? 'border-gray-200 bg-white shadow-sm'
              : 'border-[#F5C400]/20 bg-[#F4F4F2]'
          }`}
        >
          <BioSectionHeading heading={section.heading} />
          <BioSectionBlocks blocks={section.blocks} />
        </section>
      ))}
    </div>
  );
}

export default function TeamBiographyEditor({
  bio,
  memberName,
  onChange,
  onClose,
}: TeamBiographyEditorProps) {
  const sections = parseBioSections(bio);

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-gray-100">
      <header className="shrink-0 bg-white border-b border-gray-200">
        <div className="max-w-[1600px] mx-auto px-4 py-3 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <Button type="button" variant="outline" size="sm" onClick={onClose}>
              <ArrowLeft size={16} className="mr-1" />
              Back to profile
            </Button>
            <div className="min-w-0 hidden sm:block">
              <p className="text-sm font-semibold text-gray-900 truncate">Edit biography</p>
              {memberName && (
                <p className="text-xs text-gray-500 truncate">{memberName}</p>
              )}
            </div>
          </div>
          <div className="flex items-center gap-2 text-xs text-gray-500">
            <span className="hidden md:inline">Live preview</span>
            <span className="px-2 py-1 rounded-full bg-[#F5C400]/15 text-[#050505] font-medium">
              {sections.length} section{sections.length === 1 ? '' : 's'}
            </span>
          </div>
        </div>
      </header>

      <div className="flex-1 overflow-hidden">
        <div className="h-full max-w-[1600px] mx-auto grid grid-cols-1 lg:grid-cols-2">
          {/* Editor */}
          <div className="h-full overflow-y-auto border-r border-gray-200 bg-white p-4 md:p-6">
            <label htmlFor="bio-editor" className="sr-only">
              Biography
            </label>
            <Textarea
              id="bio-editor"
              value={bio}
              onChange={(e) => onChange(e.target.value)}
              placeholder={BIO_PLACEHOLDER}
              className="min-h-[calc(100vh-12rem)] font-mono text-[13px] leading-relaxed resize-none border-gray-200 focus:border-brand-yellow"
              autoFocus
            />
            <div className="mt-4 space-y-2 text-xs text-gray-500 leading-relaxed">
              <p>
                Use <code className="bg-gray-100 px-1 rounded">## Section Title</code> or put any
                section title on its own line after a blank line. Suggested:{' '}
                {SUGGESTED_BIO_HEADINGS.slice(0, 3).join(', ')}…
              </p>
              <p>
                Pull quotes: <code className="bg-gray-100 px-1 rounded">&gt; &quot;Your quote&quot;</code>.
                Keep <strong>Overview</strong> to about 5–6 lines. Blank line between paragraphs.
              </p>
            </div>
          </div>

          {/* Live preview */}
          <div className="h-full overflow-y-auto bg-[#F4F4F2] p-4 md:p-6">
            <div className="sticky top-0 z-10 mb-4 flex items-center gap-2 rounded-lg bg-white/90 backdrop-blur border border-gray-200 px-3 py-2">
              <Eye size={14} className="text-[#F5C400]" />
              <span className="text-xs font-semibold uppercase tracking-wide text-gray-600">
                Profile preview — updates as you type
              </span>
            </div>
            <TeamBiographyPreview bio={bio} />
          </div>
        </div>
      </div>
    </div>
  );
}
