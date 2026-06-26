import { Link } from 'react-router';
import OptimizedImage from '@/components/shared/OptimizedImage';

interface PageHeroProps {
  title: string;
  subtitle?: string;
  image?: string;
  breadcrumb?: { label: string; href?: string }[];
}

export default function PageHero({ title, subtitle, image }: PageHeroProps) {
  return (
    <section className="relative min-h-[40vh] md:min-h-[50vh] flex items-end overflow-hidden bg-[#050505]">
      {image && (
        <div className="absolute inset-0">
          <OptimizedImage src={image} alt="" width={1600} priority className="w-full h-full object-cover opacity-50" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#050505] via-[#050505]/60 to-transparent" />
        </div>
      )}
      <div className="relative z-10 section-container pb-16 pt-32 md:pt-40 w-full">
        <h1 className="text-display text-white max-w-3xl">{title}</h1>
        {subtitle && <p className="text-white/70 text-lg mt-4 max-w-xl">{subtitle}</p>}
      </div>
    </section>
  );
}

export function PublicLayout({ children }: { children: React.ReactNode }) {
  return <div className="min-h-screen bg-white">{children}</div>;
}

export function PageContainer({ children }: { children: React.ReactNode }) {
  return <div className="section-container py-16 md:py-24">{children}</div>;
}

export function ViewAllLink({ to, label }: { to: string; label: string }) {
  return (
    <Link to={to} className="text-[#F5C400] font-medium flex items-center gap-2 hover:gap-3 transition-all">
      {label}
      <span aria-hidden>→</span>
    </Link>
  );
}
