import type { Article } from '@/types/content';

const CHECKLIST = [
  { key: 'patientConsentConfirmed', label: 'Consent confirmed' },
  { key: 'patientNameHidden', label: 'Patient privacy reviewed' },
  { key: 'medicalReviewed', label: 'Medical language reviewed' },
] as const;

export default function EditorialChecklist({ article }: { article: Partial<Article> }) {
  return (
    <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/30">
      <p className="font-semibold text-amber-200 mb-3">Editorial checklist before publishing</p>
      <ul className="space-y-2 text-sm">
        {CHECKLIST.map(({ key, label }) => (
          <li key={key} className="flex items-center gap-2">
            <span>{article[key] ? '☑' : '☐'}</span>
            <span className={article[key] ? 'text-[#F5C400]' : 'text-white/60'}>{label}</span>
          </li>
        ))}
        <li className="text-white/50">☐ No harmful claims</li>
        <li className="text-white/50">☐ Images approved</li>
        <li className="text-white/50">☐ Donation claims accurate</li>
      </ul>
    </div>
  );
}
