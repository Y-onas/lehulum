import { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router';
import { Mail, MapPin, Phone } from 'lucide-react';
import Navigation from '@/sections/Navigation';
import Footer from '@/sections/Footer';
import { useSiteSettings } from '@/contexts/CMSContext';
import OptimizedImage from '@/components/shared/OptimizedImage';

type ContactType = 'contact' | 'outreach' | 'partnership';

const TYPE_OPTIONS: { value: ContactType; label: string }[] = [
  { value: 'contact', label: 'General Contact' },
  { value: 'outreach', label: 'Request Outreach' },
  { value: 'partnership', label: 'Partnership' },
];

export default function ContactPage() {
  const settings = useSiteSettings();
  const [searchParams] = useSearchParams();
  const [sent, setSent] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const initialType = (searchParams.get('type') as ContactType | null) ?? 'contact';
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    location: '',
    address: '',
    message: '',
    type: (['contact', 'outreach', 'partnership'].includes(initialType) ? initialType : 'contact') as ContactType,
  });

  useEffect(() => {
    const type = searchParams.get('type') as ContactType | null;
    if (type && ['contact', 'outreach', 'partnership'].includes(type)) {
      setForm((prev) => ({ ...prev, type }));
    }
  }, [searchParams]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');

    const message = [
      form.message,
      form.location ? `Location: ${form.location}` : '',
      form.address ? `Address: ${form.address}` : '',
    ]
      .filter(Boolean)
      .join('\n');

    const payload = {
      fullName: form.name.trim(),
      email: form.email.trim(),
      phone: form.phone.trim() || undefined,
      reason: form.type,
      message,
    };

    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL || '/api'}/contact`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const data = await response.json().catch(() => null);
        throw new Error(data?.error || 'Failed to send message');
      }

      setSent(true);
    } catch (err: any) {
      setError(err.message || 'Failed to send message. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const fieldClass =
    'w-full px-4 py-3 rounded-xl border border-black/10 bg-white text-sm focus:outline-none focus:border-[#F5C400] focus:ring-2 focus:ring-[#F5C400]/20 transition';

  return (
    <>
      <Navigation />

      {/* Hero */}
      <section className="relative min-h-[42vh] md:min-h-[52vh] flex items-center justify-center overflow-hidden bg-[#050505]">
        <div className="absolute inset-0">
          <OptimizedImage src="/images/about-clinic.png" alt="" width={1600} priority className="w-full h-full object-cover opacity-50" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#050505] via-[#050505]/50 to-[#050505]/30" />
        </div>
        <div className="relative z-10 text-center px-6 pt-28 pb-16 max-w-4xl mx-auto">
          <h1 className="text-white font-bold leading-tight text-4xl sm:text-5xl md:text-6xl">
            Contact with{' '}
            <span className="text-[#F5C400]">{settings.orgName.split(' ')[0]}</span>
          </h1>
          <p className="mt-3 text-white/70 text-sm sm:text-base">
            <span className="text-[#F5C400] font-medium">{settings.motto}</span>
            {' · '}
            {settings.tagline}
          </p>
          <div className="mt-4 flex items-center justify-center gap-2 text-sm">
            <Link to="/" className="text-white/70 hover:text-white transition-colors">
              Home
            </Link>
            <span className="text-white/40">/</span>
            <span className="text-[#F5C400]">Contact</span>
          </div>
        </div>
      </section>

      {/* Intro */}
      <section className="section-container pt-16 md:pt-24">
        <div className="grid md:grid-cols-2 gap-8 md:items-end">
          <div>
            <div className="section-label">
              <span className="dot-indicator"></span>Contact Us
            </div>
            <h2 className="text-h2">Let&apos;s Start a Conversation</h2>
          </div>
          <p className="text-body md:text-right">
            Reach out to our team to request outreach, explore partnership, or ask about our work across
            African communities. We respond within 2–3 business days.
          </p>
        </div>
      </section>

      {/* Info + Form */}
      <section className="section-container py-12 md:py-16">
        <div className="grid lg:grid-cols-[0.85fr_1.15fr] gap-6 lg:gap-8">
          {/* Left: info card */}
          <div className="bg-[#F4F4F2] rounded-3xl p-8 md:p-10">
            <h3 className="text-h3 mb-8">{settings.orgName}</h3>
            <ul className="space-y-6">
              <li className="flex items-start gap-4">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#F5C400]/15 text-[#F5C400] shrink-0">
                  <MapPin size={18} />
                </span>
                <div>
                  <div className="text-xs uppercase tracking-wide text-[#333333] mb-1">Address</div>
                  <div className="text-black font-medium">{settings.address}</div>
                </div>
              </li>
              <li className="flex items-start gap-4">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#F5C400]/15 text-[#F5C400] shrink-0">
                  <Phone size={18} />
                </span>
                <div>
                  <div className="text-xs uppercase tracking-wide text-[#333333] mb-1">Phone</div>
                  <a href={`tel:${settings.phone}`} className="text-black font-medium hover:text-[#F5C400] transition-colors">
                    {settings.phone}
                  </a>
                </div>
              </li>
              <li className="flex items-start gap-4">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#F5C400]/15 text-[#F5C400] shrink-0">
                  <Mail size={18} />
                </span>
                <div>
                  <div className="text-xs uppercase tracking-wide text-[#333333] mb-1">Email</div>
                  <a href={`mailto:${settings.contactEmail}`} className="text-black font-medium hover:text-[#F5C400] transition-colors break-all">
                    {settings.contactEmail}
                  </a>
                </div>
              </li>
            </ul>

            <div className="mt-10 pt-8 border-t border-black/10">
              <p className="text-sm text-[#333333]">
                For media or patient story inquiries, please include &quot;Media&quot; in your message so we can route it
                to the right team.
              </p>
            </div>
          </div>

          {/* Right: form card */}
          <div className="bg-[#F4F4F2] rounded-3xl p-8 md:p-10">
            {sent ? (
              <div className="h-full min-h-[300px] flex flex-col items-center justify-center text-center">
                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#F5C400]/15 text-[#F5C400] mb-4">
                  <Mail size={24} />
                </div>
                <p className="text-lg font-semibold text-black">Message sent</p>
                <p className="text-[#333333] mt-1">Thank you. We will be in touch soon.</p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="grid sm:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-sm font-medium mb-2">Name *</label>
                    <input
                      required
                      placeholder="Enter your name"
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      className={fieldClass}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Inquiry Type *</label>
                    <select
                      value={form.type}
                      onChange={(e) => setForm({ ...form, type: e.target.value as ContactType })}
                      className={fieldClass}
                    >
                      {TYPE_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Phone Number</label>
                    <input
                      placeholder="Enter your number"
                      value={form.phone}
                      onChange={(e) => setForm({ ...form, phone: e.target.value })}
                      className={fieldClass}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Location</label>
                    <input
                      placeholder="Town / region"
                      value={form.location}
                      onChange={(e) => setForm({ ...form, location: e.target.value })}
                      className={fieldClass}
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-sm font-medium mb-2">Email *</label>
                    <input
                      required
                      type="email"
                      placeholder="Enter your email"
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      className={fieldClass}
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-sm font-medium mb-2">Address</label>
                    <input
                      placeholder="Enter your address"
                      value={form.address}
                      onChange={(e) => setForm({ ...form, address: e.target.value })}
                      className={fieldClass}
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-sm font-medium mb-2">Message *</label>
                    <textarea
                      required
                      placeholder="Write your message..."
                      value={form.message}
                      onChange={(e) => setForm({ ...form, message: e.target.value })}
                      className={`${fieldClass} min-h-[140px] resize-y`}
                    />
                  </div>
                </div>
                <button type="submit" disabled={submitting} className="btn-primary w-full justify-center disabled:opacity-60">
                  {submitting ? 'Sending...' : 'Send Message'}
                </button>
                {error && <p className="text-sm text-red-600 text-center">{error}</p>}
              </form>
            )}
          </div>
        </div>
      </section>

      <Footer />
    </>
  );
}
