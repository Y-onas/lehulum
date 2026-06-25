import { useParams } from 'react-router';
import Navigation from '../sections/Navigation';
import Footer from '../sections/Footer';
import { useEffect } from 'react';

export default function ProgramDetailPage() {
  const { id } = useParams();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const formatAmount = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const calculateProgress = (raised: number, goal: number) => {
    return (raised / goal) * 100;
  };

  if (id !== 'access-to-clean-water') {
    return (
      <div className="relative">
        <Navigation />
        <div className="min-h-screen flex items-center justify-center pt-24">
          <div className="text-center">
            <h1 className="text-3xl font-bold mb-4">Program Coming Soon</h1>
            <p className="text-gray-600">
              Details for this program will be available shortly.
            </p>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  const program = {
    tag: 'Water Purification Project',
    title: 'Access to Clean Water',
    description:
      'Provide clean water access through filtration systems, safe water distribution and hygiene education.',
    image: '/images/prog-3.jpg',
    date: 'Oct 30, 2025',
    location: 'Vietnam',
    raised: 20800,
    goal: 60000,
  };

  return (
    <div className="relative bg-white overflow-x-hidden">
      <Navigation />

      {/* Hero Section with Image Overlay */}
      <section className="relative bg-black pt-20">
        <div className="section-container py-16 md:py-20">
          <span className="inline-block px-4 py-1.5 border border-[#F5C400] text-[#F5C400] text-sm font-medium rounded-full mb-6">
            {program.tag}
          </span>
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-6 max-w-3xl">
            {program.title}
          </h1>
          <p className="text-white/70 text-base md:text-lg max-w-xl">
            {program.description}
          </p>
        </div>

        {/* Hero Image - Overlapping into content */}
        <div className="section-container pb-12">
          <div className="relative aspect-[16/9] md:aspect-[21/9] rounded-3xl overflow-hidden">
            <img
              src={program.image}
              alt={program.title}
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* Main Content */}
      <section className="pb-16 bg-white -mt-6">
        <div className="section-container">
          <div className="grid lg:grid-cols-[1fr_380px] gap-12">
            {/* Left Column - Content */}
            <div>
              {/* Meta Info */}
              <div className="flex flex-wrap gap-8 mb-12 pb-8 border-b border-gray-200">
                <div className="flex items-center gap-2 text-white bg-black px-4 py-2 rounded-full text-sm">
                  <span className="font-medium">Date:</span>
                  <span>{program.date}</span>
                </div>
                <div className="flex items-center gap-2 text-white bg-black px-4 py-2 rounded-full text-sm">
                  <span className="font-medium">Location:</span>
                  <span>{program.location}</span>
                </div>
              </div>

              {/* Content Sections */}
              <div className="space-y-10">
                <div>
                  <h2 className="text-2xl md:text-3xl font-bold text-black mb-4">
                    Introduction & Commitment
                  </h2>
                  <p className="text-gray-700 text-base leading-relaxed">
                    Clean water is a basic human right and a cornerstone of health and dignity. Our programs
                    come to ensure every individual has access to safe, portable water – reducing waterborne
                    diseases and alleviating hardship for vulnerable communities.
                  </p>
                </div>

                <div>
                  <h2 className="text-2xl md:text-3xl font-bold text-black mb-4">
                    How We Work
                  </h2>
                  <p className="text-gray-700 text-base leading-relaxed">
                    We deploy water control regions and collaborate with local governments, engineers, and
                    community leaders to design sustainable water solutions. Through filtration systems,
                    borehole, filtration purifiers, and rainwater harvesting, we provide clean water in areas
                    facing scarcity, pollution, and infrastructure challenges.
                  </p>
                </div>

                <div>
                  <h2 className="text-2xl md:text-3xl font-bold text-black mb-4">
                    Key Program Interventions
                  </h2>
                  <ul className="space-y-4">
                    <li className="text-gray-700 text-base leading-relaxed">
                      <strong className="text-black">Water Infrastructure Projects:</strong> Installation of wells, boreholes, and gravity-fed water
                      systems for dry region areas; close to homes and schools.
                    </li>
                    <li className="text-gray-700 text-base leading-relaxed">
                      <strong className="text-black">Water Purification & Filtration:</strong> Distribution of filters and construction of treatment
                      stations to ensure water safety in the source.
                    </li>
                    <li className="text-gray-700 text-base leading-relaxed">
                      <strong className="text-black">Sanitation & Hygiene Programs:</strong> Education on household safe water storage, and
                      sanitation practices to prevent contamination.
                    </li>
                    <li className="text-gray-700 text-base leading-relaxed">
                      <strong className="text-black">Community Training & Maintenance:</strong> Empowering local maintenance teams to
                      ensure sustainability and long-term operation.
                    </li>
                    <li className="text-gray-700 text-base leading-relaxed">
                      <strong className="text-black">Emergency Water Relief:</strong> Rapid deployment of clean water supplies during droughts,
                      disasters, or humanitarian crises.
                    </li>
                  </ul>
                </div>

                <div>
                  <h2 className="text-2xl md:text-3xl font-bold text-black mb-4">
                    Sustainable Impact
                  </h2>
                  <p className="text-gray-700 text-base leading-relaxed mb-4">
                    By combining infrastructure with education, help community involvement, we not only
                    deliver clean water but also help individuals rely upon, support agriculture, enforce school attendance,
                    and improve therapeutic outcomes.
                  </p>
                  <p className="text-gray-700 text-base leading-relaxed">
                    Access to water reduces disease, supports livelihoods, and restores dignity to some of the world's most
                    marginalized communities. It's not just water—it's life-sustaining, future-building infrastructure.
                  </p>
                </div>
              </div>
            </div>

            {/* Right Column - Donation Card */}
            <div className="lg:sticky lg:top-24 h-fit">
              <div className="bg-[#f5f5f5] rounded-3xl p-8">
                <span className="inline-block px-3 py-1.5 text-[#F5C400] text-sm font-medium mb-6">
                  {program.tag}
                </span>

                <div className="mb-8">
                  <div className="mb-2">
                    <span className="text-sm text-gray-600">Raised Amount</span>
                    <div className="text-3xl font-bold text-black mt-1">
                      {formatAmount(program.raised)}
                    </div>
                  </div>
                  
                  <div className="mb-4">
                    <span className="text-sm text-gray-600">Goal Amount</span>
                    <div className="text-3xl font-bold text-black mt-1">
                      {formatAmount(program.goal)}
                    </div>
                  </div>
                  
                  {/* Progress Bar */}
                  <div className="w-full h-2 bg-gray-300 rounded-full overflow-hidden mt-6">
                    <div
                      className="h-full bg-[#F5C400] rounded-full transition-all duration-500"
                      style={{ width: `${calculateProgress(program.raised, program.goal)}%` }}
                    ></div>
                  </div>
                </div>

                <button className="w-full btn-primary py-4 text-base font-semibold justify-center">
                  Donate Now
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
