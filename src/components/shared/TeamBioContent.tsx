import type { BioContentBlock } from '@/lib/format';
import { FEATURED_BIO_HEADINGS, isLikelyBioSectionHeading } from '@/lib/format';

export { FEATURED_BIO_HEADINGS as SUGGESTED_BIO_HEADINGS };

function splitHeadingHighlight(heading: string) {
  const featured =
    FEATURED_BIO_HEADINGS.find((h) => h.toLowerCase() === heading.toLowerCase()) ?? null;

  const words = heading.trim().split(/\s+/);
  if (words.length <= 2) {
    return { lead: '', highlight: heading };
  }

  if (featured) {
    const splitAt = Math.max(1, Math.floor(words.length * 0.3));
    return {
      lead: `${words.slice(0, splitAt).join(' ')} `,
      highlight: words.slice(splitAt).join(' '),
    };
  }

  const highlightCount = Math.min(4, Math.max(3, Math.ceil(words.length / 2)));
  const splitAt = words.length - highlightCount;

  return {
    lead: `${words.slice(0, splitAt).join(' ')} `,
    highlight: words.slice(splitAt).join(' '),
  };
}

export function BioSectionHeading({
  heading,
  size = 'large',
}: {
  heading: string;
  size?: 'large' | 'inline';
}) {
  const { lead, highlight } = splitHeadingHighlight(heading);
  const isFeatured = isLikelyBioSectionHeading(heading);

  const sizeClass =
    size === 'large'
      ? 'text-2xl md:text-3xl mb-6'
      : 'text-xl md:text-2xl mt-8 mb-4';

  return (
    <h2
      className={`font-bold leading-tight tracking-tight ${sizeClass} ${
        isFeatured ? 'pt-2 border-t border-[#F5C400]/30' : ''
      }`}
    >
      {lead ? (
        <>
          <span className="text-[#050505]">{lead}</span>
          <span className="text-[#F5C400]">{highlight}</span>
        </>
      ) : (
        <span className="text-[#F5C400]">{highlight}</span>
      )}
    </h2>
  );
}

export function BioPullQuote({ text }: { text: string }) {
  const cleaned = text.replace(/^["']|["']$/g, '').trim();

  return (
    <blockquote className="relative my-8 py-2 pl-8 md:pl-10">
      <span
        aria-hidden
        className="absolute left-0 top-0 text-6xl md:text-7xl font-serif leading-none text-[#F5C400]/35 select-none"
      >
        &ldquo;
      </span>
      <p className="relative text-lg md:text-xl font-medium italic text-[#050505] leading-relaxed">
        {cleaned}
      </p>
      <span
        aria-hidden
        className="mt-1 block text-4xl font-serif leading-none text-[#F5C400]/35 select-none"
      >
        &rdquo;
      </span>
    </blockquote>
  );
}

export function BioSectionBlocks({ blocks }: { blocks: BioContentBlock[] }) {
  return (
    <div className="space-y-5">
      {blocks.map((block, index) => {
        if (block.type === 'quote') {
          return <BioPullQuote key={index} text={block.text} />;
        }
        if (block.type === 'subheading') {
          return <BioSectionHeading key={index} heading={block.text} size="inline" />;
        }
        return (
          <p key={index} className="text-[#333333] text-base md:text-lg leading-[1.85]">
            {block.text}
          </p>
        );
      })}
    </div>
  );
}
