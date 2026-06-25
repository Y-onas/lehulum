import { Link } from 'react-router';
import Navigation from '../sections/Navigation';
import Footer from '../sections/Footer';
import { useEffect } from 'react';

const programs = [
  {
    id: 'healthcare-access',
    image: '/images/prog-1.jpg',
    tag: 'Emergency Health Relief',
    title: 'Healthcare Access',
    description:
      'Ensure fast delivery of medical and health units during emergency to provide care and support recovery.',
    raised: 16800,
    goal: 40000,
  },
  {
    id: 'nutritional-support',
    image: '/images/prog-2.jpg',
    tag: 'Food Security Initiative',
    title: 'Nutritional Support',
    description:
      'Ensure timely access to nutritious food, clean water, and supplements for communities in times of crisis.',
    raised: 60800,
    goal: 100000,
  },
  {
    id: 'access-to-clean-water',
    image: '/images/prog-3.jpg',
    tag: 'Water Purification Project',
    title: 'Access to Clean Water',
    description:
      'Provide clean water access through filtration systems, safe water distribution and hygiene education.',
    raised: 20800,
    goal: 60000,
  },
];

export default function ProgramsPage() {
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

  return (
    <div className="relative min-h-screen bg-[#f5f5f5] overflow-x-hidden">
      <Navigation />

      {/* Hero Section */}
      <section className="relative min-h-[400px] flex items-center bg-black pt-24 pb-20 overflow-hidden">
        {/* Decorative blobs on the right */}
        <div className="absolute right-0 top-1/2 -translate-y-1/2 w-[500px] h-[500px] pointer-events-none">
          <div className="absolute right-0 top-0 w-64 h-64 bg-[#F5C400]/20 rounded-full blur-3xl"></div>
          <div className="absolute right-20 bottom-0 w-80 h-80 bg-gray-800 rounded-full blur-2xl"></div>
        </div>
        
        <div className="section-container relative z-10">
          <span className="inline-block px-4 py-1.5 border border-[#F5C400] text-[#F5C400] text-sm font-medium rounded-full mb-6">
            Programs
          </span>
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-4 max-w-2xl">
            Programs That Makes Difference
          </h1>
          <p className="text-white/60 text-base md:text-lg max-w-xl">
            Programs that uplift communities through education, healthcare and live support.
          </p>
        </div>
      </section>

      {/* Programs Section */}
      <section className="py-12 md:py-16">
        <div className="section-container">
          <div className="space-y-6">
            {programs.map((program) => (
              <div
                key={program.id}
                className="bg-white rounded-3xl overflow-hidden shadow-sm"
              >
                <div className="grid md:grid-cols-[280px_1fr] lg:grid-cols-[320px_1fr] gap-0">
                  {/* Image */}
                  <div className="relative aspect-[4/3] md:aspect-auto">
                    <img
                      src={program.image}
                      alt={program.title}
                      className="w-full h-full object-cover"
                    />
                  </div>

                  {/* Content */}
                  <div className="p-8 md:p-10 flex flex-col justify-between">
                    <div>
                      <span className="inline-block px-3 py-1 text-[#F5C400] text-xs font-medium mb-4">
                        {program.tag}
                      </span>
                      <h2 className="text-2xl md:text-3xl font-bold text-black mb-3">
                        {program.title}
                      </h2>
                      <p className="text-gray-600 text-base mb-8">
                        {program.description}
                      </p>

                      {/* Progress */}
                      <div className="grid grid-cols-2 gap-8 mb-8">
                        <div>
                          <p className="text-sm text-gray-500 mb-1">
                            Raised Amount
                          </p>
                          <p className="text-xl md:text-2xl font-bold text-black">
                            {formatAmount(program.raised)}
                          </p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-500 mb-1">
                            Goal Amount
                          </p>
                          <p className="text-xl md:text-2xl font-bold text-black">
                            {formatAmount(program.goal)}
                          </p>
                        </div>
                      </div>
                    </div>

                    <Link
                      to={`/programs/${program.id}`}
                      className="inline-flex items-center justify-center px-8 py-3 bg-white border border-black text-black font-medium rounded-full hover:bg-black hover:text-white transition-colors w-fit text-sm"
                    >
                      Learn More
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
