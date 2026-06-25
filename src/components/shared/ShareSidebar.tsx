import { Facebook, Twitter, Mail, Printer, Link2 } from 'lucide-react';
import { useState } from 'react';

export default function ShareSidebar({ title, url }: { title: string; url?: string }) {
  const [copied, setCopied] = useState(false);
  const shareUrl = url || (typeof window !== 'undefined' ? window.location.href : '');

  const copyLink = async () => {
    await navigator.clipboard.writeText(shareUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const links = [
    { icon: Facebook, label: 'Facebook', href: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}` },
    { icon: Twitter, label: 'X / Twitter', href: `https://twitter.com/intent/tweet?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(title)}` },
    { icon: Mail, label: 'Email', href: `mailto:?subject=${encodeURIComponent(title)}&body=${encodeURIComponent(shareUrl)}` },
  ];

  return (
    <>
      {/* Desktop sticky sidebar */}
      <aside className="hidden lg:block sticky top-28 self-start">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#333333] mb-4">Share this</p>
        <div className="flex flex-col gap-3">
          {links.map(({ icon: Icon, label, href }) => (
            <a
              key={label}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 text-sm text-[#333333] hover:text-[#F5C400] transition-colors"
            >
              <Icon size={18} />
              {label}
            </a>
          ))}
          <button
            onClick={() => window.print()}
            className="flex items-center gap-2 text-sm text-[#333333] hover:text-[#F5C400] transition-colors"
          >
            <Printer size={18} />
            Print
          </button>
          <button
            onClick={copyLink}
            className="flex items-center gap-2 text-sm text-[#333333] hover:text-[#F5C400] transition-colors"
          >
            <Link2 size={18} />
            {copied ? 'Copied!' : 'Copy link'}
          </button>
        </div>
      </aside>

      {/* Mobile share bar */}
      <div className="lg:hidden flex flex-wrap gap-3 mb-8 pb-6 border-b border-black/10">
        {links.map(({ icon: Icon, label, href }) => (
          <a
            key={label}
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 px-4 py-2 rounded-full bg-[#F4F4F2] text-sm font-medium hover:bg-[#F5C400]/10 hover:text-[#F5C400] transition-colors"
          >
            <Icon size={16} />
            {label}
          </a>
        ))}
        <button
          onClick={copyLink}
          className="flex items-center gap-2 px-4 py-2 rounded-full bg-[#F4F4F2] text-sm font-medium hover:bg-[#F5C400]/10 transition-colors"
        >
          <Link2 size={16} />
          {copied ? 'Copied!' : 'Copy link'}
        </button>
      </div>
    </>
  );
}
