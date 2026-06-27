export function formatCurrency(n: number): string {
  if (n >= 1_000_000) return `$${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `$${(n / 1_000).toFixed(1)}k`;
  return `$${n.toLocaleString()}`;
}

export function formatNumber(n: number): string {
  return n.toLocaleString();
}

export function timeAgo(iso: string): string {
  if (iso === "—") return iso;
  const then = new Date(iso).getTime();
  const now = Date.now();
  const diff = Math.max(0, now - then);
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 30) return `${days}d ago`;
  const months = Math.floor(days / 30);
  return `${months}mo ago`;
}

/** Paragraphs within a section — split on blank lines. */
export function splitSectionParagraphs(text: string): string[] {
  const body = text?.trim();
  if (!body) return [];

  if (/\n{2,}/.test(body)) {
    return body
      .split(/\n{2,}/)
      .map((p) => p.replace(/\n/g, ' ').trim())
      .filter(Boolean);
  }

  if (body.includes('\n')) {
    return body
      .split('\n')
      .map((p) => p.trim())
      .filter(Boolean);
  }

  return [body];
}

export const FEATURED_BIO_HEADINGS = [
  'A Life Dedicated to ENT Care',
  'Building a Center of Excellence',
  'Training the Next Generation',
  'Innovation and Research',
  'Global Recognition',
  'A Vision for the Future',
];

function normalizeBioLine(line: string): string {
  return line.trim().replace(/^##\s+/, '');
}

export function matchFeaturedHeading(line: string): string | null {
  const normalized = normalizeBioLine(line);
  if (!normalized) return null;
  return (
    FEATURED_BIO_HEADINGS.find((heading) => heading.toLowerCase() === normalized.toLowerCase()) ??
    null
  );
}

const BIO_HEADING_SMALL_WORDS = new Set([
  'a',
  'an',
  'the',
  'and',
  'or',
  'of',
  'for',
  'in',
  'to',
  'with',
  'on',
  'at',
  'by',
  'from',
]);

/** Title-like standalone line (e.g. "From Rural Roots to Medical Leadership"). */
export function isLikelyBioSectionHeading(line: string): boolean {
  const normalized = normalizeBioLine(line);
  if (!normalized) return false;
  if (matchFeaturedHeading(line)) return true;
  if (/^##\s+/.test(line.trim())) return true;

  const words = normalized.split(/\s+/).filter(Boolean);
  if (words.length < 2 || words.length > 14) return false;
  if (normalized.length > 90) return false;
  if (normalized.startsWith('>') || /^["“]/.test(normalized)) return false;
  if (/[.!?]$/.test(normalized) && words.length >= 6) return false;

  const significantWords = words.filter((w) => !BIO_HEADING_SMALL_WORDS.has(w.toLowerCase()));
  if (significantWords.length === 0) return false;

  const titled = significantWords.filter((w) => /^[A-Z0-9]/.test(w)).length;
  return titled / significantWords.length >= 0.75;
}

function resolveBioSectionHeading(line: string, prevLine: string): string | null {
  const featured = matchFeaturedHeading(line);
  if (featured) return featured;

  const markdownHeading = line.match(/^##\s+(.+)$/);
  if (markdownHeading) return markdownHeading[1].trim();

  // Generic headings must sit on their own line after a paragraph break.
  if (isLikelyBioSectionHeading(line) && !prevLine.trim()) {
    return normalizeBioLine(line);
  }

  return null;
}

function bioHasSectionStructure(text: string): boolean {
  const lines = text.split('\n');
  return lines.some((line, index) =>
    Boolean(resolveBioSectionHeading(line, index > 0 ? lines[index - 1] : '')),
  );
}

function splitBioIntoSections(text: string): { heading: string; body: string }[] {
  const lines = text.split('\n');
  const sections: { heading: string; body: string }[] = [];
  let currentHeading = '';
  let currentBody: string[] = [];

  const flush = () => {
    const body = currentBody.join('\n').trim();
    if (!currentHeading && !body) return;
    sections.push({
      heading: currentHeading || 'Overview',
      body,
    });
    currentBody = [];
  };

  for (let index = 0; index < lines.length; index++) {
    const line = lines[index];
    const prevLine = index > 0 ? lines[index - 1] : '';
    const heading = resolveBioSectionHeading(line, prevLine);

    if (heading) {
      flush();
      currentHeading = heading;
    } else {
      currentBody.push(line);
    }
  }

  flush();
  return sections.filter((section) => section.body.length > 0);
}

export type BioContentBlock =
  | { type: 'paragraph'; text: string }
  | { type: 'quote'; text: string }
  | { type: 'subheading'; text: string };

function isQuoteChunk(chunk: string): boolean {
  const trimmed = chunk.trim();
  if (trimmed.startsWith('>')) return true;
  if (/^["“].+["”]$/s.test(trimmed) && trimmed.length < 400) return true;
  return false;
}

function parseQuoteText(chunk: string): string {
  return chunk
    .trim()
    .replace(/^>\s*/, '')
    .replace(/^["“]|["”]$/g, '')
    .trim();
}

/** Split section body into paragraphs and pull quotes (`> quote` or `"quote"`). */
export function parseSectionBlocks(body: string): BioContentBlock[] {
  const text = body?.trim();
  if (!text) return [];

  const chunks = /\n{2,}/.test(text)
    ? text.split(/\n{2,}/).map((c) => c.trim()).filter(Boolean)
    : text.includes('\n')
      ? text.split('\n').map((c) => c.trim()).filter(Boolean)
      : [text];

  return chunks.flatMap((chunk): BioContentBlock[] => {
    if (isQuoteChunk(chunk)) {
      return [{ type: 'quote', text: parseQuoteText(chunk) }];
    }

    const heading = resolveBioSectionHeading(chunk, '');
    if (heading) {
      return [{ type: 'subheading', text: heading }];
    }

    return [{ type: 'paragraph', text: chunk.replace(/\n/g, ' ').trim() }];
  });
}

export interface BioSection {
  heading: string;
  blocks: BioContentBlock[];
}

/** Parse biography into sections. Use `## Heading` or a title on its own line after a blank line. */
export function parseBioSections(bio: string): BioSection[] {
  const text = bio?.trim();
  if (!text) return [];

  if (bioHasSectionStructure(text)) {
    return splitBioIntoSections(text)
      .map((section) => ({
        heading: section.heading,
        blocks: parseSectionBlocks(section.body),
      }))
      .filter((section) => section.blocks.length > 0);
  }

  return [
    {
      heading: 'Overview',
      blocks: parseSectionBlocks(text),
    },
  ];
}

export function parseQualifications(value: string | string[] | undefined): string[] {
  if (Array.isArray(value)) return value.filter(Boolean);
  return String(value || '')
    .split(',')
    .map((q) => q.trim())
    .filter(Boolean);
}
