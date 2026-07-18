import { Facebook, Instagram, Linkedin, MessageCircle, Youtube } from 'lucide-react';
import { getActiveSocialLinks } from '@/lib/socialLinks';

type SocialLinksListProps = {
  links: Record<string, string> | undefined;
  className?: string;
  linkClassName?: string;
  iconSize?: number;
  layout?: 'list' | 'icons';
};

function SocialIcon({ platform, size }: { platform: string; size: number }) {
  switch (platform) {
    case 'youtube':
      return <Youtube size={size} />;
    case 'facebook':
      return <Facebook size={size} />;
    case 'instagram':
      return <Instagram size={size} />;
    case 'linkedin':
      return <Linkedin size={size} />;
    case 'twitter':
      return <MessageCircle size={size} />;
    default:
      return <MessageCircle size={size} />;
  }
}

export default function SocialLinksList({
  links,
  className = '',
  linkClassName = '',
  iconSize = 22,
  layout = 'list',
}: SocialLinksListProps) {
  const activeLinks = getActiveSocialLinks(links);

  if (activeLinks.length === 0) {
    return null;
  }

  if (layout === 'icons') {
    return (
      <div className={className}>
        {activeLinks.map((link) => (
          <a
            key={link.platform}
            href={link.url}
            target="_blank"
            rel="noopener noreferrer"
            className={linkClassName}
            aria-label={link.label}
          >
            <SocialIcon platform={link.platform} size={iconSize} />
          </a>
        ))}
      </div>
    );
  }

  return (
    <ul className={className}>
      {activeLinks.map((link) => (
        <li key={link.platform}>
          <a
            href={link.url}
            target="_blank"
            rel="noopener noreferrer"
            className={linkClassName}
          >
            {link.label}
          </a>
        </li>
      ))}
    </ul>
  );
}
