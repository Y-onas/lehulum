import { useState } from 'react';
import { useNavigate } from 'react-router';
import { Heart } from 'lucide-react';
import PageHeader from '@/components/admin/shared/PageHeader';
import SearchFilter from '@/components/admin/shared/SearchFilter';
import StatusBadge from '@/components/admin/shared/StatusBadge';
import { articles } from '@/data/demoData';

const statusLabels: Record<string, string> = {
  draft: 'DRAFT', in_review: 'IN REVIEW', medical_review: 'MEDICAL REVIEW',
  approved: 'APPROVED', scheduled: 'SCHEDULED', published: 'PUBLISHED',
};

export default function PatientStories() {
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');

  // Patient stories are articles with patient-related topics
  const patientStories = articles.filter((a) =>
    ['Mental Health', 'Crisis Response'].includes(a.topic)
  );

  const filtered = patientStories.filter((a) => {
    const matchesSearch = !search || a.title.toLowerCase().includes(search.toLowerCase());
    const matchesFilter = filter === 'all' || a.status === filter;
    return matchesSearch && matchesFilter;
  });

  return (
    <div className="p-4 lg:p-6 max-w-6xl">
      <PageHeader
        title="Patient Stories"
        subtitle="Manage patient testimonials and case studies with HIPAA compliance"
        action={
          <button
            onClick={() => navigate('/admin/articles/new')}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-brand-yellow hover:bg-[#E0B000] text-brand-black text-[12px] font-medium rounded-md transition-colors"
          >
            <Heart size={14} />
            <span>New story</span>
          </button>
        }
      />
      <SearchFilter
        search={search}
        onSearch={setSearch}
        filterValue={filter}
        onFilterChange={setFilter}
        filterOptions={[
          { value: 'all', label: 'All' },
          { value: 'draft', label: 'Draft' },
          { value: 'medical_review', label: 'Medical Review' },
          { value: 'published', label: 'Published' },
        ]}
      />
      <div className="bg-white rounded-lg border border-gray-100 overflow-hidden">
        <table className="w-full text-[12px]">
          <thead>
            <tr className="border-b border-gray-100 text-gray-400">
              <th className="text-left px-4 py-2.5 font-medium">Story</th>
              <th className="text-left px-4 py-2.5 font-medium">Consent</th>
              <th className="text-left px-4 py-2.5 font-medium">Medical Review</th>
              <th className="text-left px-4 py-2.5 font-medium">Status</th>
              <th className="text-left px-4 py-2.5 font-medium">Author</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((story) => (
              <tr
                key={story.id}
                onClick={() => navigate(`/admin/articles/${story.id}`)}
                className="border-b border-gray-50 hover:bg-gray-50 cursor-pointer transition-colors"
              >
                <td className="px-4 py-3">
                  <div className="font-medium text-gray-800">{story.title}</div>
                  <div className="text-[11px] text-gray-400">{story.location}</div>
                </td>
                <td className="px-4 py-3">
                  <span className={`inline-flex items-center gap-1 text-[11px] ${story.patientConsent ? 'text-brand-yellow' : 'text-red-500'}`}>
                    {story.patientConsent ? '✓ Consented' : '✗ Missing'}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <span className={`text-[11px] ${story.medicalReviewed ? 'text-brand-yellow' : 'text-amber-600'}`}>
                    {story.medicalReviewed ? '✓ Reviewed' : 'Pending'}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <StatusBadge status={story.status} label={statusLabels[story.status]} />
                </td>
                <td className="px-4 py-3 text-gray-600">{story.author}</td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr><td colSpan={5} className="px-4 py-8 text-center text-gray-400">No patient stories found</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
