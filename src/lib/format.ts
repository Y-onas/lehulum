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

  for (const line of lines) {
    const featured = matchFeaturedHeading(line);
    const markdownHeading = line.match(/^##\s+(.+)$/);

    if (featured) {
      flush();
      currentHeading = featured;
    } else if (markdownHeading) {
      flush();
      currentHeading = markdownHeading[1].trim();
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

    const featured = matchFeaturedHeading(chunk);
    if (featured) {
      return [{ type: 'subheading', text: featured }];
    }

    return [{ type: 'paragraph', text: chunk.replace(/\n/g, ' ').trim() }];
  });
}

export interface BioSection {
  heading: string;
  blocks: BioContentBlock[];
}

/** Parse biography into sections. Use `## Heading` or featured titles on their own line. */
export function parseBioSections(bio: string): BioSection[] {
  const text = bio?.trim();
  if (!text) return [];

  const hasStructure =
    /^##\s+/m.test(text) || text.split('\n').some((line) => matchFeaturedHeading(line));

  if (hasStructure) {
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
