import { Link } from 'react-router';
import { ChevronRight, Home } from 'lucide-react';

export interface BreadcrumbItem {
  label: string;
  href?: string;
}

export default function Breadcrumb({ items }: { items: BreadcrumbItem[] }) {
  return (
    <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1 text-sm text-[#333333] mb-6">
      <Link to="/" className="hover:text-[#F5C400] transition-colors flex items-center gap-1">
        <Home size={14} />
        Home
      </Link>
      {items.map((item, i) => (
        <span key={i} className="flex items-center gap-1">
          <ChevronRight size={14} className="text-[#999]" />
          {item.href ? (
            <Link to={item.href} className="hover:text-[#F5C400] transition-colors">
              {item.label}
            </Link>
          ) : (
            <span className="text-black font-medium truncate max-w-[200px]">{item.label}</span>
          )}
        </span>
      ))}
    </nav>
  );
}
