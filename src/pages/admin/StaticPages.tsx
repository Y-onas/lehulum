import { useState } from 'react';
import { useNavigate } from 'react-router';
import { ExternalLink, FileCode, Edit } from 'lucide-react';
import PageHeader from '@/components/admin/shared/PageHeader';

const MANAGED_PAGES = [
  {
    id: 'home',
    title: 'Home Page Images',
    slug: 'home',
    publicPath: '/',
    editPath: '/admin/pages/home',
    description: 'Hero, impact, how to help, and donation images — grouped by section',
  },
  {
    id: 'about',
    title: 'About Us',
    slug: 'about',
    publicPath: '/about',
    editPath: '/admin/pages/about',
    description: 'Mission, vision, story, values, and page copy',
  },
  {
    id: 'contact',
    title: 'Contact Us',
    slug: 'contact',
    publicPath: '/contact',
    editPath: '/admin/pages/contact',
    description: 'Contact details, intro copy, and hero — same form as the public page',
  },
  {
    id: 'partners',
    title: 'Partners & Collaborators',
    slug: 'partners',
    publicPath: '/',
    editPath: '/admin/pages/partners',
    description: 'Partner names shown in the homepage marquee',
  },
] as const;

export default function StaticPages() {
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const filtered = MANAGED_PAGES.filter((page) =>
    !search || page.title.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="p-4 lg:p-6 max-w-4xl">
      <PageHeader
        title="Pages"
        subtitle="Edit static website pages. Changes appear on the public site after you save."
      />
      <div className="relative mb-4">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search pages..."
          className="w-full max-w-sm px-3 py-1.5 bg-white border border-gray-200 rounded-md text-[12px] outline-none focus:border-brand-yellow"
        />
      </div>
      <div className="bg-white rounded-lg border border-gray-100 overflow-hidden">
        <table className="w-full text-[12px]">
          <thead>
            <tr className="border-b border-gray-100 text-gray-400">
              <th className="text-left px-4 py-2.5 font-medium">Page</th>
              <th className="text-left px-4 py-2.5 font-medium">URL</th>
              <th className="text-left px-4 py-2.5 font-medium">Description</th>
              <th className="text-left px-4 py-2.5 font-medium w-24"></th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((page) => (
              <tr key={page.id} className="border-b border-gray-50 hover:bg-gray-50 transition-colors">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    <FileCode size={14} className="text-gray-400" />
                    <span className="font-medium text-gray-800">{page.title}</span>
                  </div>
                </td>
                <td className="px-4 py-3 text-gray-500">{page.publicPath}</td>
                <td className="px-4 py-3 text-gray-500">{page.description}</td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => navigate(page.editPath)}
                      className="p-1.5 text-gray-400 hover:text-brand-yellow transition-colors"
                      title="Edit page"
                    >
                      <Edit size={14} />
                    </button>
                    <a
                      href={page.publicPath}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-1.5 text-gray-400 hover:text-brand-yellow transition-colors"
                      title="View live page"
                    >
                      <ExternalLink size={14} />
                    </a>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
