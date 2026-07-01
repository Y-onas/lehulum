import { useState } from 'react';
import { useParams, useNavigate } from 'react-router';
import { GripVertical, Trash2, Eye, Save, Image, Type, Quote, BarChart3, Video, Check } from 'lucide-react';
import PageHeader from '@/components/admin/shared/PageHeader';
import ContentBlockRenderer from '@/components/shared/ContentBlockRenderer';
import { articles } from '@/data/demoData';
import type { ContentBlock, BlockType } from '@/types';

const blockIcons: Record<BlockType, React.ReactNode> = {
  heading: <Type size={14} />,
  paragraph: <Type size={14} />,
  image: <Image size={14} />,
  youtube: <Video size={14} />,
  quote: <Quote size={14} />,
  statistics: <BarChart3 size={14} />,
};

export default function ArticleEditor() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const isNew = id === 'new';
  const existingArticle = articles.find((a) => a.id === id);

  const [title, setTitle] = useState(existingArticle?.title || '');
  const [excerpt, setExcerpt] = useState(existingArticle?.excerpt || '');
  const [topic, setTopic] = useState(existingArticle?.topic || '');
  const [location, setLocation] = useState(existingArticle?.location || '');
  const [metaTitle, setMetaTitle] = useState(existingArticle?.metaTitle || '');
  const [metaDescription, setMetaDescription] = useState(existingArticle?.metaDescription || '');
  const [blocks, setBlocks] = useState<ContentBlock[]>(existingArticle?.blocks?.length ? existingArticle.blocks : [
    { id: '1', type: 'heading', content: 'Heading' },
    { id: '2', type: 'paragraph', content: 'Start writing...' },
    { id: '3', type: 'image', content: '', imagePlacement: 'hero' },
  ]);
  const [safetyChecks, setSafetyChecks] = useState({
    patientConsent: existingArticle?.patientConsent ?? true,
    medicalReviewed: existingArticle?.medicalReviewed ?? false,
    altTextComplete: existingArticle?.altTextComplete ?? false,
    seoComplete: existingArticle?.seoComplete ?? false,
  });
  const [previewMode, setPreviewMode] = useState(false);

  const addBlock = (type: BlockType) => {
    const newBlock: ContentBlock = {
      id: Date.now().toString(),
      type,
      content: type === 'heading' ? 'New Heading' : type === 'paragraph' ? '' : type === 'quote' ? '' : '',
    };
    setBlocks([...blocks, newBlock]);
  };

  const removeBlock = (blockId: string) => {
    setBlocks(blocks.filter((b) => b.id !== blockId));
  };

  const updateBlock = (blockId: string, content: string) => {
    setBlocks(blocks.map((b) => b.id === blockId ? { ...b, content } : b));
  };

  const previewBlocks = blocks.map((block) => {
    const id = block.id;
    switch (block.type) {
      case 'heading':
        return { id, type: 'heading' as const, data: { text: block.content } };
      case 'paragraph':
        return { id, type: 'paragraph' as const, data: { text: block.content } };
      case 'quote':
        return { id, type: 'pullQuote' as const, data: { text: block.content } };
      case 'youtube':
        return { id, type: 'videoEmbed' as const, data: { url: block.content, platform: 'youtube' } };
      case 'statistics':
        return {
          id,
          type: 'statisticBlock' as const,
          data: {
            stats: [
              { value: '—', label: 'Patients Treated' },
              { value: '—', label: 'Lives Impacted' },
              { value: '—', label: 'Days Active' },
            ],
          },
        };
      case 'image':
        return {
          id,
          type: 'image' as const,
          data: { src: block.content || '/placeholder.svg', alt: '', caption: '' },
        };
      default:
        return { id, type: 'paragraph' as const, data: { text: block.content || '' } };
    }
  });

  return (
    <div className="p-4 lg:p-6 max-w-5xl">
      <PageHeader
        title={isNew ? 'New Article' : 'Edit Article'}
        subtitle={isNew ? 'Create a new article' : `Editing: ${title}`}
        backTo="/admin/articles"
      />

      {/* Toolbar */}
      <div className="flex items-center gap-2 mb-4 flex-wrap">
        {!previewMode && (
        <div className="flex items-center gap-1 bg-white border border-gray-200 rounded-md p-1">
          {(['heading', 'paragraph', 'image', 'youtube', 'quote', 'statistics'] as BlockType[]).map((type) => (
            <button
              key={type}
              onClick={() => addBlock(type)}
              className="flex items-center gap-1 px-2 py-1 text-[11px] text-gray-600 hover:bg-gray-100 rounded transition-colors capitalize"
            >
              {blockIcons[type]}
              <span className="hidden sm:inline">{type}</span>
            </button>
          ))}
        </div>
        )}
        <div className="flex items-center gap-1 ml-auto">
          <button
            onClick={() => setPreviewMode(!previewMode)}
            className="flex items-center gap-1 px-3 py-1.5 text-[12px] text-gray-600 hover:bg-gray-100 rounded-md transition-colors"
          >
            <Eye size={14} />
            <span>{previewMode ? 'Edit' : 'Preview'}</span>
          </button>
          <button
            onClick={() => navigate('/admin/articles')}
            className="flex items-center gap-1 px-3 py-1.5 bg-brand-yellow hover:bg-[#E0B000] text-brand-black text-[12px] font-medium rounded-md transition-colors"
          >
            <Save size={14} />
            <span>Save</span>
          </button>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-6">
        {previewMode ? (
          <div className="flex-1 min-w-0">
            <div className="bg-white rounded-lg border border-gray-100 p-6 md:p-10">
              <p className="text-[11px] font-semibold text-gray-400 uppercase mb-2">Preview</p>
              <h1 className="text-2xl md:text-4xl font-bold leading-tight mb-4">{title || 'Untitled article'}</h1>
              <div className="flex flex-wrap gap-3 text-sm text-gray-500 mb-8 pb-6 border-b border-gray-100">
                {topic && <span className="font-semibold text-[#F5C400]">{topic}</span>}
                {location && <span>{location}</span>}
              </div>
              {excerpt && <p className="text-lg text-[#333333] leading-relaxed mb-8">{excerpt}</p>}
              <ContentBlockRenderer blocks={previewBlocks} />
            </div>
          </div>
        ) : (
        <>
        {/* Main editor */}
        <div className="flex-1 min-w-0 space-y-4">
          {/* Title */}
          <div className="bg-white rounded-lg border border-gray-100 p-4">
            <label className="block text-[11px] font-semibold text-gray-500 uppercase mb-1.5">Title</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Article title"
              className="w-full px-3 py-2 border border-gray-200 rounded-md text-[13px] outline-none focus:border-brand-yellow"
            />
          </div>

          {/* Blocks */}
          <div className="space-y-2">
            {blocks.map((block) => (
              <div key={block.id} className="bg-white rounded-lg border border-gray-100 p-3 group hover:border-gray-200 transition-colors">
                <div className="flex items-center gap-2 mb-2">
                  <GripVertical size={14} className="text-gray-300 cursor-grab" />
                  <span className="text-[10px] font-semibold text-gray-400 uppercase">{block.type}</span>
                  <button
                    onClick={() => removeBlock(block.id)}
                    className="ml-auto opacity-0 group-hover:opacity-100 p-1 text-gray-400 hover:text-red-500 transition-all"
                  >
                    <Trash2 size={12} />
                  </button>
                </div>
                {block.type === 'heading' && (
                  <input
                    type="text"
                    value={block.content}
                    onChange={(e) => updateBlock(block.id, e.target.value)}
                    placeholder="Heading text"
                    className="w-full px-3 py-2 border border-gray-200 rounded-md text-[15px] font-semibold outline-none focus:border-brand-yellow"
                  />
                )}
                {(block.type === 'paragraph' || block.type === 'quote') && (
                  <textarea
                    value={block.content}
                    onChange={(e) => updateBlock(block.id, e.target.value)}
                    placeholder={`Enter ${block.type}...`}
                    rows={block.type === 'quote' ? 3 : 4}
                    className={`w-full px-3 py-2 border border-gray-200 rounded-md text-[13px] outline-none focus:border-brand-yellow resize-y ${block.type === 'quote' ? 'italic border-l-4 border-l-brand-yellow' : ''}`}
                  />
                )}
                {block.type === 'image' && (
                  <div className="border-2 border-dashed border-gray-200 rounded-md p-8 text-center hover:border-brand-yellow transition-colors cursor-pointer">
                    <Image size={24} className="mx-auto text-gray-300 mb-2" />
                    <p className="text-[12px] text-gray-500">Click to upload or drag image here</p>
                    <div className="flex gap-2 mt-3 justify-center">
                      {(['hero', 'full_width', 'inline', 'left_wrap', 'right_wrap', 'thumbnail'] as const).map((p) => (
                        <button
                          key={p}
                          onClick={() => setBlocks(blocks.map((b) => b.id === block.id ? { ...b, imagePlacement: p } : b))}
                          className={`px-2 py-0.5 text-[9px] rounded ${block.imagePlacement === p ? 'bg-brand-yellow text-brand-black' : 'bg-gray-100 text-gray-500'}`}
                        >
                          {p.replace('_', ' ')}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
                {block.type === 'youtube' && (
                  <input
                    type="text"
                    value={block.content}
                    onChange={(e) => updateBlock(block.id, e.target.value)}
                    placeholder="Paste YouTube URL"
                    className="w-full px-3 py-2 border border-gray-200 rounded-md text-[12px] outline-none focus:border-brand-yellow"
                  />
                )}
                {block.type === 'statistics' && (
                  <div className="grid grid-cols-3 gap-2">
                    {['Patients Treated', 'Lives Impacted', 'Days Active'].map((label) => (
                      <div key={label} className="text-center p-2 bg-gray-50 rounded">
                        <input
                          type="text"
                          placeholder="0"
                          className="w-full text-center text-lg font-bold bg-transparent outline-none"
                        />
                        <div className="text-[9px] text-gray-500 mt-1">{label}</div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Sidebar */}
        <div className="w-full lg:w-[280px] space-y-4">
          {/* Metadata */}
          <div className="bg-white rounded-lg border border-gray-100 p-4">
            <h3 className="text-[11px] font-semibold text-gray-500 uppercase mb-3">Metadata</h3>
            <div className="space-y-3">
              <div>
                <label className="block text-[11px] text-gray-500 mb-1">Excerpt</label>
                <textarea
                  value={excerpt}
                  onChange={(e) => setExcerpt(e.target.value)}
                  rows={2}
                  className="w-full px-2.5 py-1.5 border border-gray-200 rounded-md text-[12px] outline-none focus:border-brand-yellow resize-y"
                />
              </div>
              <div>
                <label className="block text-[11px] text-gray-500 mb-1">Topic</label>
                <input
                  type="text"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  className="w-full px-2.5 py-1.5 border border-gray-200 rounded-md text-[12px] outline-none focus:border-brand-yellow"
                />
              </div>
              <div>
                <label className="block text-[11px] text-gray-500 mb-1">Location</label>
                <input
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="w-full px-2.5 py-1.5 border border-gray-200 rounded-md text-[12px] outline-none focus:border-brand-yellow"
                />
              </div>
              <div>
                <label className="block text-[11px] text-gray-500 mb-1">SEO Title</label>
                <input
                  type="text"
                  value={metaTitle}
                  onChange={(e) => setMetaTitle(e.target.value)}
                  className="w-full px-2.5 py-1.5 border border-gray-200 rounded-md text-[12px] outline-none focus:border-brand-yellow"
                />
              </div>
              <div>
                <label className="block text-[11px] text-gray-500 mb-1">SEO Description</label>
                <textarea
                  value={metaDescription}
                  onChange={(e) => setMetaDescription(e.target.value)}
                  rows={2}
                  className="w-full px-2.5 py-1.5 border border-gray-200 rounded-md text-[12px] outline-none focus:border-brand-yellow resize-y"
                />
              </div>
            </div>
          </div>

          {/* Safety Checklist */}
          <div className="bg-white rounded-lg border border-gray-100 p-4">
            <h3 className="text-[11px] font-semibold text-gray-500 uppercase mb-3">Safety Checklist</h3>
            <div className="space-y-2">
              {Object.entries(safetyChecks).map(([key, value]) => (
                <label key={key} className="flex items-center gap-2 cursor-pointer">
                  <div className={`w-4 h-4 rounded border flex items-center justify-center transition-colors ${value ? 'bg-brand-yellow border-brand-yellow' : 'border-gray-300'}`}>
                    {value && <Check size={10} className="text-white" />}
                  </div>
                  <input
                    type="checkbox"
                    checked={value}
                    onChange={(e) => setSafetyChecks({ ...safetyChecks, [key]: e.target.checked })}
                    className="sr-only"
                  />
                  <span className="text-[11px] text-gray-600 capitalize">{key.replace(/([A-Z])/g, ' $1').trim()}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Publish */}
          <div className="bg-white rounded-lg border border-gray-100 p-4">
            <h3 className="text-[11px] font-semibold text-gray-500 uppercase mb-3">Publish</h3>
            <button
              onClick={() => navigate('/admin/articles')}
              className="w-full py-2 bg-brand-yellow hover:bg-[#E0B000] text-brand-black text-[12px] font-medium rounded-md transition-colors mb-2"
            >
              Publish Now
            </button>
            <button
              onClick={() => navigate('/admin/articles')}
              className="w-full py-2 border border-gray-200 hover:bg-gray-50 text-gray-600 text-[12px] font-medium rounded-md transition-colors"
            >
              Save Draft
            </button>
          </div>
        </div>
        </>
        )}
      </div>
    </div>
  );
}
