import { useState } from 'react';
import Navigation from '@/sections/Navigation';
import Footer from '@/sections/Footer';
import PageHero, { PageContainer } from '@/components/shared/PageHero';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from 'sonner';
import { publicAPI } from '@/lib/api';
import { HandshakeIcon, Building2, Mail, Phone, MapPin, MessageSquare } from 'lucide-react';

export default function OutreachPage() {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    organization_name: '',
    contact_name: '',
    email: '',
    phone: '',
    region: '',
    request_type: '',
    message: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      await publicAPI.submitOutreach(formData);
      toast.success('Thank you! We will get back to you within 48 hours.');
      setFormData({
        organization_name: '',
        contact_name: '',
        email: '',
        phone: '',
        region: '',
        request_type: '',
        message: '',
      });
    } catch (error) {
      toast.error('Failed to submit request. Please try again.');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  return (
    <>
      <Navigation />
      <PageHero
        title="Partner With Us"
        subtitle="Let's work together to bring ENT healthcare to those who need it most"
        image="/images/hero-about.jpg"
      />

      <PageContainer>
        <div className="grid lg:grid-cols-2 gap-12 mb-16">
          {/* Info Section */}
          <div>
            <h2 className="text-3xl font-bold mb-6">Why Partner With Lehulum?</h2>
            <p className="text-lg text-gray-700 mb-8">
              We believe in collaboration to maximize our impact. Whether you're a healthcare
              organization, corporate sponsor, government agency, or community group, we welcome
              partnerships that help us reach more people in need.
            </p>

            <div className="space-y-6">
              <div className="flex gap-4">
                <div className="h-12 w-12 bg-[#F5C400]/10 rounded-lg flex items-center justify-center flex-shrink-0">
                  <HandshakeIcon className="h-6 w-6 text-[#F5C400]" />
                </div>
                <div>
                  <h3 className="font-semibold mb-2">Healthcare Partnerships</h3>
                  <p className="text-sm text-gray-600">
                    Collaborate on medical missions, training programs, and capacity building.
                  </p>
                </div>
              </div>

              <div className="flex gap-4">
                <div className="h-12 w-12 bg-[#F5C400]/10 rounded-lg flex items-center justify-center flex-shrink-0">
                  <Building2 className="h-6 w-6 text-[#F5C400]" />
                </div>
                <div>
                  <h3 className="font-semibold mb-2">Corporate Sponsorship</h3>
                  <p className="text-sm text-gray-600">
                    Support our campaigns and receive recognition for your social impact.
                  </p>
                </div>
              </div>

              <div className="flex gap-4">
                <div className="h-12 w-12 bg-[#F5C400]/10 rounded-lg flex items-center justify-center flex-shrink-0">
                  <MapPin className="h-6 w-6 text-[#F5C400]" />
                </div>
                <div>
                  <h3 className="font-semibold mb-2">Community Outreach</h3>
                  <p className="text-sm text-gray-600">
                    Help us identify communities in need and facilitate local engagement.
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-8 p-6 bg-gray-50 rounded-lg">
              <h3 className="font-semibold mb-2">Questions?</h3>
              <p className="text-sm text-gray-600 mb-4">
                Our partnerships team is ready to discuss opportunities.
              </p>
              <a href="mailto:partnerships@lehulum.org" className="text-[#F5C400] font-medium hover:underline">
                partnerships@lehulum.org
              </a>
            </div>
          </div>

          {/* Form Section */}
          <div className="bg-white rounded-2xl shadow-lg p-8">
            <h2 className="text-2xl font-bold mb-6">Submit Partnership Request</h2>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label className="block text-sm font-medium mb-2">
                  <Building2 className="inline h-4 w-4 mr-1" />
                  Organization Name *
                </label>
                <Input
                  required
                  value={formData.organization_name}
                  onChange={(e) => handleChange('organization_name', e.target.value)}
                  placeholder="Your organization"
                  disabled={loading}
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">
                  Contact Person *
                </label>
                <Input
                  required
                  value={formData.contact_name}
                  onChange={(e) => handleChange('contact_name', e.target.value)}
                  placeholder="Full name"
                  disabled={loading}
                />
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2">
                    <Mail className="inline h-4 w-4 mr-1" />
                    Email *
                  </label>
                  <Input
                    required
                    type="email"
                    value={formData.email}
                    onChange={(e) => handleChange('email', e.target.value)}
                    placeholder="email@example.com"
                    disabled={loading}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">
                    <Phone className="inline h-4 w-4 mr-1" />
                    Phone
                  </label>
                  <Input
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => handleChange('phone', e.target.value)}
                    placeholder="+251 9XX XXX XXX"
                    disabled={loading}
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">
                  <MapPin className="inline h-4 w-4 mr-1" />
                  Region/Location
                </label>
                <Input
                  value={formData.region}
                  onChange={(e) => handleChange('region', e.target.value)}
                  placeholder="City, Region, or Country"
                  disabled={loading}
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Partnership Type *</label>
                <Select
                  value={formData.request_type}
                  onValueChange={(value) => handleChange('request_type', value)}
                  disabled={loading}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select partnership type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="healthcare">Healthcare Partnership</SelectItem>
                    <SelectItem value="corporate">Corporate Sponsorship</SelectItem>
                    <SelectItem value="community">Community Outreach</SelectItem>
                    <SelectItem value="volunteer">Volunteer Program</SelectItem>
                    <SelectItem value="equipment">Equipment Donation</SelectItem>
                    <SelectItem value="other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">
                  <MessageSquare className="inline h-4 w-4 mr-1" />
                  Message *
                </label>
                <Textarea
                  required
                  value={formData.message}
                  onChange={(e) => handleChange('message', e.target.value)}
                  placeholder="Tell us about your organization and how you'd like to partner with us..."
                  rows={6}
                  disabled={loading}
                />
              </div>

              <Button type="submit" className="w-full" size="lg" disabled={loading}>
                {loading ? 'Submitting...' : 'Submit Partnership Request'}
              </Button>

              <p className="text-xs text-gray-500 text-center">
                By submitting this form, you agree to be contacted by our team regarding partnership opportunities.
              </p>
            </form>
          </div>
        </div>
      </PageContainer>

      <Footer />
    </>
  );
}
