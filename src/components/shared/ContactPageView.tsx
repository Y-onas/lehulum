import { Link } from 'react-router';
import { Mail, MapPin, Phone } from 'lucide-react';
import OptimizedImage from '@/components/shared/OptimizedImage';
import { resolveContactHeroImage, resolveContactHeroTitle } from '@/lib/contactPageDefaults';
import type { ContactPageConfig } from '@/types/content';

export type ContactType = 'contact' | 'outreach' | 'partnership';

export const CONTACT_TYPE_OPTIONS: { value: ContactType; label: string }[] = [
  { value: 'contact', label: 'General Contact' },
  { value: 'outreach', label: 'Request Outreach' },
  { value: 'partnership', label: 'Partnership' },
];

export type ContactFormState = {
  name: string;
  email: string;
  phone: string;
  location: string;
  address: string;
  message: string;
  type: ContactType;
};

type ContactPageViewProps = {
  orgName: string;
  motto: string;
  tagline: string;
  contactEmail: string;
  phone: string;
  address: string;
  contactPage: ContactPageConfig;
  form: ContactFormState;
  onFormChange: (patch: Partial<ContactFormState>) => void;
  onSubmit?: (e: React.FormEvent) => void;
  submitting?: boolean;
  sent?: boolean;
  error?: string;
  preview?: boolean;
};

const fieldClass =
  'w-full px-4 py-3 rounded-xl border border-black/10 bg-white text-sm focus:outline-none focus:border-[#F5C400] focus:ring-2 focus:ring-[#F5C400]/20 transition';

export default function ContactPageView({
  orgName,
  motto,
  tagline,
  contactEmail,
  phone,
  address,
  contactPage,
  form,
  onFormChange,
  onSubmit,
  submitting = false,
  sent = false,
  error = '',
  preview = false,
}: ContactPageViewProps) {
  const hero = resolveContactHeroTitle(orgName, contactPage);
  const heroImage = resolveContactHeroImage(contactPage);

  return (
    <div className={preview ? 'overflow-hidden bg-white' : undefined}>
      <section
        className={
          preview
            ? 'relative min-h-[200px] flex items-center justify-center overflow-hidden bg-[#050505]'
            : 'relative min-h-[42vh] md:min-h-[52vh] flex items-center justify-center overflow-hidden bg-[#050505]'
        }
      >
        <div className="absolute inset-0">
          <OptimizedImage
            src={heroImage}
            alt=""
            width={1600}
            priority={!preview}
            className="w-full h-full object-cover opacity-50"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#050505] via-[#050505]/50 to-[#050505]/30" />
        </div>
        <div
          className={
            preview
              ? 'relative z-10 text-center px-4 py-8 max-w-4xl mx-auto w-full'
              : 'relative z-10 text-center px-6 pt-28 pb-16 max-w-4xl mx-auto'
          }
        >
          <h1
            className={
              preview
                ? 'text-white font-bold leading-tight text-2xl sm:text-3xl'
                : 'text-white font-bold leading-tight text-4xl sm:text-5xl md:text-6xl'
            }
          >
            {typeof hero === 'string' ? (
              hero
            ) : (
              <>
                {hero.prefix}{' '}
                <span className="text-[#F5C400]">{hero.highlight}</span>
              </>
            )}
          </h1>
          <p className="mt-3 text-white/70 text-sm sm:text-base">
            {motto && <span className="text-[#F5C400] font-medium">{motto}</span>}
            {motto && tagline ? ' · ' : ''}
            {tagline}
          </p>
          {!preview && (
            <div className="mt-4 flex items-center justify-center gap-2 text-sm">
              <Link to="/" className="text-white/70 hover:text-white transition-colors">
                Home
              </Link>
              <span className="text-white/40">/</span>
              <span className="text-[#F5C400]">Contact</span>
            </div>
          )}
        </div>
      </section>

      <section className={preview ? 'max-w-full px-4 pt-8 pb-4' : 'section-container pt-16 md:pt-24'}>
        <div className={preview ? 'grid grid-cols-1 gap-4' : 'grid md:grid-cols-2 gap-8 md:items-end'}>
          <div>
            <div className="section-label">
              <span className="dot-indicator" />
              {contactPage.sectionLabel}
            </div>
            <h2 className={preview ? 'text-xl font-semibold tracking-tight' : 'text-h2'}>
              {contactPage.heading}
            </h2>
          </div>
          <p className={preview ? 'text-sm text-[#333333] leading-relaxed' : 'text-body md:text-right'}>
            {contactPage.intro}
          </p>
        </div>
      </section>

      <section className={preview ? 'max-w-full px-4 pb-8' : 'section-container py-12 md:py-16'}>
        <div
          className={
            preview
              ? 'grid grid-cols-1 gap-4'
              : 'grid lg:grid-cols-[0.85fr_1.15fr] gap-6 lg:gap-8'
          }
        >
          <div className={preview ? 'bg-[#F4F4F2] rounded-2xl p-5' : 'bg-[#F4F4F2] rounded-3xl p-8 md:p-10'}>
            <h3 className={preview ? 'text-lg font-semibold mb-5' : 'text-h3 mb-8'}>{orgName}</h3>
            <ul className={preview ? 'space-y-4' : 'space-y-6'}>
              <li className="flex items-start gap-4">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#F5C400]/15 text-[#F5C400] shrink-0">
                  <MapPin size={18} />
                </span>
                <div>
                  <div className="text-xs uppercase tracking-wide text-[#333333] mb-1">Address</div>
                  <div className="text-black font-medium">{address || '—'}</div>
                </div>
              </li>
              <li className="flex items-start gap-4">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#F5C400]/15 text-[#F5C400] shrink-0">
                  <Phone size={18} />
                </span>
                <div>
                  <div className="text-xs uppercase tracking-wide text-[#333333] mb-1">Phone</div>
                  {phone ? (
                    <a
                      href={`tel:${phone}`}
                      className="text-black font-medium hover:text-[#F5C400] transition-colors"
                    >
                      {phone}
                    </a>
                  ) : (
                    <div className="text-black font-medium">—</div>
                  )}
                </div>
              </li>
              <li className="flex items-start gap-4">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#F5C400]/15 text-[#F5C400] shrink-0">
                  <Mail size={18} />
                </span>
                <div>
                  <div className="text-xs uppercase tracking-wide text-[#333333] mb-1">Email</div>
                  {contactEmail ? (
                    <a
                      href={`mailto:${contactEmail}`}
                      className="text-black font-medium hover:text-[#F5C400] transition-colors break-all"
                    >
                      {contactEmail}
                    </a>
                  ) : (
                    <div className="text-black font-medium">—</div>
                  )}
                </div>
              </li>
            </ul>

            {contactPage.infoNote && (
              <div className={preview ? 'mt-6 pt-5 border-t border-black/10' : 'mt-10 pt-8 border-t border-black/10'}>
                <p className="text-sm text-[#333333]">{contactPage.infoNote}</p>
              </div>
            )}
          </div>

          <div className={preview ? 'bg-[#F4F4F2] rounded-2xl p-5' : 'bg-[#F4F4F2] rounded-3xl p-8 md:p-10'}>
            {sent ? (
              <div className="h-full min-h-[300px] flex flex-col items-center justify-center text-center">
                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#F5C400]/15 text-[#F5C400] mb-4">
                  <Mail size={24} />
                </div>
                <p className="text-lg font-semibold text-black">Message sent</p>
                <p className="text-[#333333] mt-1">Thank you. We will be in touch soon.</p>
              </div>
            ) : (
              <form
                onSubmit={
                  preview
                    ? (e) => e.preventDefault()
                    : onSubmit
                }
                className="space-y-4"
              >
                <div className={preview ? 'grid grid-cols-1 gap-4' : 'grid sm:grid-cols-2 gap-5'}>
                  <div>
                    <label className="block text-sm font-medium mb-2">Name *</label>
                    <input
                      required={!preview}
                      disabled={preview}
                      placeholder="Enter your name"
                      value={form.name}
                      onChange={(e) => onFormChange({ name: e.target.value })}
                      className={fieldClass}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Inquiry Type *</label>
                    <select
                      disabled={preview}
                      value={form.type}
                      onChange={(e) =>
                        onFormChange({ type: e.target.value as ContactType })
                      }
                      className={fieldClass}
                    >
                      {CONTACT_TYPE_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Phone Number</label>
                    <input
                      disabled={preview}
                      placeholder="Enter your number"
                      value={form.phone}
                      onChange={(e) => onFormChange({ phone: e.target.value })}
                      className={fieldClass}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Location</label>
                    <input
                      disabled={preview}
                      placeholder="Town / region"
                      value={form.location}
                      onChange={(e) => onFormChange({ location: e.target.value })}
                      className={fieldClass}
                    />
                  </div>
                  <div className={preview ? '' : 'sm:col-span-2'}>
                    <label className="block text-sm font-medium mb-2">Email *</label>
                    <input
                      required={!preview}
                      disabled={preview}
                      type="email"
                      placeholder="Enter your email"
                      value={form.email}
                      onChange={(e) => onFormChange({ email: e.target.value })}
                      className={fieldClass}
                    />
                  </div>
                  <div className={preview ? '' : 'sm:col-span-2'}>
                    <label className="block text-sm font-medium mb-2">Address</label>
                    <input
                      disabled={preview}
                      placeholder="Enter your address"
                      value={form.address}
                      onChange={(e) => onFormChange({ address: e.target.value })}
                      className={fieldClass}
                    />
                  </div>
                  <div className={preview ? '' : 'sm:col-span-2'}>
                    <label className="block text-sm font-medium mb-2">Message *</label>
                    <textarea
                      required={!preview}
                      disabled={preview}
                      placeholder="Write your message..."
                      value={form.message}
                      onChange={(e) => onFormChange({ message: e.target.value })}
                      className={`${fieldClass} ${preview ? 'min-h-[100px]' : 'min-h-[140px]'} resize-y`}
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  disabled={preview || submitting}
                  className="btn-primary w-full justify-center disabled:opacity-60"
                >
                  {preview ? 'Send Message (preview)' : submitting ? 'Sending...' : 'Send Message'}
                </button>
                {error && <p className="text-sm text-red-600 text-center">{error}</p>}
              </form>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
