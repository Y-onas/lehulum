import { Link } from 'react-router';
import { ArrowRight } from 'lucide-react';
import type { Campaign } from '@/types/content';
import OptimizedImage from '@/components/shared/OptimizedImage';
import { Progress } from '@/components/ui/progress';

export default function CampaignProgressCard({ campaign }: { campaign: Campaign }) {
  const goal = campaign.goalAmount || 0;
  const raised = campaign.raisedAmount || 0;
  const pct = goal > 0 ? Math.min(100, Math.round((raised / goal) * 100)) : 0;

  return (
    <div className="bg-[#141414] rounded-3xl overflow-hidden border border-white/10">
      <div className="h-48 overflow-hidden">
        <OptimizedImage src={campaign.heroImage || '/images/cause-1.jpg'} alt={campaign.title} width={800} className="w-full h-full object-cover hover:scale-105 transition-transform duration-500" />
      </div>
      <div className="p-6">
        <div className="flex gap-2 mb-3">
          <span className={`text-xs px-2 py-1 rounded-full ${campaign.active ? 'bg-[#F5C400]/20 text-[#F5C400]' : 'bg-white/10 text-white/60'}`}>
            {campaign.completed ? 'Completed' : campaign.active ? 'Active' : 'Inactive'}
          </span>
          <span className="text-xs px-2 py-1 rounded-full bg-white/10 text-white/60">{campaign.campaignType}</span>
        </div>
        <h3 className="text-white text-xl font-bold mb-3 leading-snug">{campaign.title}</h3>
        <p className="text-white/60 text-sm mb-4 line-clamp-2">{campaign.summary}</p>
        <Progress value={pct} className="h-2 mb-2 bg-white/10" />
        <div className="flex justify-between text-sm text-white/70 mb-6">
          <span>{campaign.currency} {raised.toLocaleString()} raised</span>
          <span>{pct}% of {campaign.currency} {goal.toLocaleString()}</span>
        </div>
        <Link to={`/campaigns/${campaign.slug}`} className="btn-white inline-flex">
          Learn More
          <ArrowRight className="arrow-icon" size={16} />
        </Link>
      </div>
    </div>
  );
}
