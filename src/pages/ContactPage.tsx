import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router';
import Navigation from '@/sections/Navigation';
import Footer from '@/sections/Footer';
import ContactPageView, {
  type ContactFormState,
  type ContactType,
} from '@/components/shared/ContactPageView';
import { useSiteSettings } from '@/contexts/CMSContext';
import { mergeContactPageConfig } from '@/lib/contactPageDefaults';

export default function ContactPage() {
  const settings = useSiteSettings();
  const contactPage = mergeContactPageConfig(settings.contactPage);
  const [searchParams] = useSearchParams();
  const [sent, setSent] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const initialType = (searchParams.get('type') as ContactType | null) ?? 'contact';
  const [form, setForm] = useState<ContactFormState>({
    name: '',
    email: '',
    phone: '',
    location: '',
    address: '',
    message: '',
    type: (['contact', 'outreach', 'partnership'].includes(initialType) ? initialType : 'contact'),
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

  return (
    <>
      <Navigation />
      <ContactPageView
        orgName={settings.orgName}
        motto={settings.motto}
        tagline={settings.tagline}
        contactEmail={settings.contactEmail}
        phone={settings.phone}
        address={settings.address}
        contactPage={contactPage}
        form={form}
        onFormChange={(patch) => setForm((prev) => ({ ...prev, ...patch }))}
        onSubmit={handleSubmit}
        submitting={submitting}
        sent={sent}
        error={error}
      />
      <Footer />
    </>
  );
}
