import type { SectionPost } from '@/types/content';

export function inferPublicationSource(url?: string | null): string {
  if (!url) return 'External Publication';

  try {
    const hostname = new URL(url).hostname.replace(/^www\./, '').toLowerCase();
    const sourceMap: Record<string, string> = {
      'researchgate.net': 'ResearchGate',
      'pubmed.ncbi.nlm.nih.gov': 'PubMed',
      'ncbi.nlm.nih.gov': 'PubMed',
      'scholar.google.com': 'Google Scholar',
      'doi.org': 'DOI',
      'sciencedirect.com': 'ScienceDirect',
      'springer.com': 'Springer',
      'link.springer.com': 'Springer',
      'wiley.com': 'Wiley',
      'onlinelibrary.wiley.com': 'Wiley',
      'bmj.com': 'BMJ',
      'thelancet.com': 'The Lancet',
      'nature.com': 'Nature',
      'frontiersin.org': 'Frontiers',
      'plos.org': 'PLOS',
      'journals.plos.org': 'PLOS',
    };

    for (const [domain, label] of Object.entries(sourceMap)) {
      if (hostname === domain || hostname.endsWith(`.${domain}`)) {
        return label;
      }
    }

    const root = hostname.split('.').slice(-2).join('.');
    const label = root.split('.')[0];
    return label.charAt(0).toUpperCase() + label.slice(1);
  } catch {
    return 'External Publication';
  }
}

export function getResearchSource(post: SectionPost): string {
  return post.publicationSource || inferPublicationSource(post.publicationUrl);
}

export function formatResearchDate(value?: string): string | null {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
}

export function sortResearchPosts(posts: SectionPost[]): SectionPost[] {
  return [...posts].sort((a, b) => {
    const aTime = new Date(a.publishedDate || a.createdAt).getTime();
    const bTime = new Date(b.publishedDate || b.createdAt).getTime();
    return bTime - aTime;
  });
}

export function researchForTeamMember(posts: SectionPost[], teamMemberId: string): SectionPost[] {
  return sortResearchPosts(
    posts.filter(
      (post) =>
        post.published &&
        (post.teamMemberIds?.includes(teamMemberId) ||
          post.teamMembers?.some((member) => member.id === teamMemberId))
    )
  );
}

export function authorNames(post: SectionPost): string {
  const names = post.teamMembers?.map((member) => member.name).filter(Boolean) || [];
  if (names.length > 0) return names.join(', ');
  return post.authorName || 'Research Team';
}
