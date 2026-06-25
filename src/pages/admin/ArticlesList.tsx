import { useState } from 'react';
import { useNavigate } from 'react-router';
import { FileText } from 'lucide-react';
import PageHeader from '@/components/admin/shared/PageHeader';
import SearchFilter from '@/components/admin/shared/SearchFilter';
import StatusBadge from '@/components/admin/shared/StatusBadge';
import { articles } from '@/data/demoData';

const statusLabels: Record<string, string> = {
  draft: 'DRAFT', in_review: 'IN REVIEW', medical_review: 'MEDICAL REVIEW',
  approved: 'APPROVED', scheduled: 'SCHEDULED', published: 'PUBLISHED', archived: 'ARCHIVED',
};

export default function ArticlesList() {
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');

  const filtered = articles.filter((a) => {
    const matchesSearch = !search || a.title.toLowerCase().includes(search.toLowerCase()) || a.author.toLowerCase().includes(search.toLowerCase());
    const matchesFilter = filter === 'all' || a.status === filter;
    return matchesSearch && matchesFilter;
  });

  return (
    <div className="p-4 lg:p-6 max-w-6xl">
      <PageHeader
        title="Articles"
        subtitle="Manage all long-form articles and stories"
        action={
          <button
            onClick={() => navigate('/admin/articles/new')}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-brand-yellow hover:bg-[#E0B000] text-brand-black text-[12px] font-medium rounded-md transition-colors"
          >
            <FileText size={14} />
            <span>New article</span>
          </button>
        }
      />
      <SearchFilter
        search={search}
        onSearch={setSearch}
        filterValue={filter}
        onFilterChange={setFilter}
        filterOptions={[
          { value: 'all', label: 'All Status' },
          { value: 'draft', label: 'Draft' },
          { value: 'in_review', label: 'In Review' },
          { value: 'medical_review', label: 'Medical Review' },
          { value: 'approved', label: 'Approved' },
          { value: 'scheduled', label: 'Scheduled' },
          { value: 'published', label: 'Published' },
          { value: 'archived', label: 'Archived' },
        ]}
      />
      <div className="bg-white rounded-lg border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-[12px]">
            <thead>
              <tr className="border-b border-gray-100 text-gray-400">
                <th className="text-left px-4 py-2.5 font-medium">Title</th>
                <th className="text-left px-4 py-2.5 font-medium">Topic</th>
                <th className="text-left px-4 py-2.5 font-medium">Status</th>
                <th className="text-left px-4 py-2.5 font-medium">Author</th>
                <th className="text-left px-4 py-2.5 font-medium">Last Updated</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((article) => (
                <tr
                  key={article.id}
                  onClick={() => navigate(`/admin/articles/${article.id}`)}
                  className="border-b border-gray-50 hover:bg-gray-50 cursor-pointer transition-colors"
                >
                  <td className="px-4 py-3">
                    <div className="font-medium text-gray-800">{article.title}</div>
                    <div className="text-[11px] text-gray-400 mt-0.5">{article.excerpt}</div>
                  </td>
                  <td className="px-4 py-3 text-gray-600">{article.topic}</td>
                  <td className="px-4 py-3">
                    <StatusBadge status={article.status} label={statusLabels[article.status]} />
                  </td>
                  <td className="px-4 py-3 text-gray-600">{article.author}</td>
                  <td className="px-4 py-3 text-gray-400">{article.lastUpdated}</td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-gray-400">
                    No articles found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
