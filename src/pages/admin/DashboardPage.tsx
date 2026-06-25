import { Link } from "react-router";
import { useQuery } from "@tanstack/react-query";
import { PageBody, PageHeader } from "@/components/admin/app-shell";
import { StatusChip } from "@/components/admin/status-chip";
import { Button } from "@/components/ui/button";
import { useApi } from "@/lib/api-client";
import { formatCurrency, formatNumber, timeAgo } from "@/lib/format";
import { ArrowUpRight, ImageIcon, FileWarning, ShieldAlert } from "lucide-react";

export default function DashboardPage() {
  const { getAuthToken, api } = useApi();

  // Fetch articles
  const { data: articlesData } = useQuery({
    queryKey: ['articles', 'dashboard'],
    queryFn: async () => {
      const token = await getAuthToken();
      return api.getArticles(token!, { limit: 10 });
    },
  });

  // Fetch campaigns
  const { data: campaignsData } = useQuery({
    queryKey: ['campaigns', 'dashboard'],
    queryFn: () => api.getCampaigns({ status: 'active' }),
  });

  // Fetch contact submissions
  const { data: contactData } = useQuery({
    queryKey: ['contact', 'dashboard'],
    queryFn: async () => {
      const token = await getAuthToken();
      return api.getContactSubmissions(token!, { limit: 10, status: 'new' });
    },
  });

  // Fetch audit logs
  const { data: auditData } = useQuery({
    queryKey: ['audit', 'dashboard'],
    queryFn: async () => {
      const token = await getAuthToken();
      return api.getAuditLogs(token!, { limit: 6 });
    },
  });

  // Fetch media
  const { data: mediaData } = useQuery({
    queryKey: ['media', 'dashboard'],
    queryFn: async () => {
      const token = await getAuthToken();
      return api.getMedia(token!, { limit: 6 });
    },
  });

  const articles = (articlesData as any)?.data || [];
  const campaigns = (campaignsData as any)?.data || [];
  const contactSubmissions = (contactData as any)?.data || [];
  const auditLog = (auditData as any)?.data || [];
  const media = (mediaData as any)?.data || [];

  const drafts = articles.filter((a: any) => a.status === "draft").length;
  const published = articles.filter((a: any) => a.status === "published").length;
  const medReview = articles.filter((a: any) => a.status === "needs_medical_review").length;
  const activeCampaigns = campaigns.filter((c: any) => c.status === "active").length;
  const totalDonations = campaigns.reduce((s: number, c: any) => s + (c.raised || 0), 0);
  const newInquiries = contactSubmissions.filter((c: any) => c.status === 'new').length;

  // Mock values for compliance checks (will be real API later)
  const consentIssues = 0;
  const altMissing = 0;
  const seoMissing = 0;

  return (
    <PageBody>
      <PageHeader
        eyebrow="Overview"
        title="System overview"
        description="Editorial pipeline, safety checks, donations, and recent activity at a glance."
        actions={
          <Button asChild className="bg-action text-white hover:bg-action/90 rounded-md">
            <Link to="/admin/articles/new">
              New article <ArrowUpRight className="ml-1 size-3.5" />
            </Link>
          </Button>
        }
      />

      {/* KPI grid */}
      <section className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 mb-8">
        <Kpi label="Published" value={formatNumber(published)} delta="+4 this week" />
        <Kpi label="Drafts" value={formatNumber(drafts)} />
        <Kpi
          label="Med review"
          value={String(medReview).padStart(2, "0")}
          delta="Requires sign-off"
          highlight
        />
        <Kpi label="Active campaigns" value={formatNumber(activeCampaigns)} />
        <Kpi label="Donations" value={formatCurrency(totalDonations)} delta="+12% vs LY" />
        <Kpi label="Inquiries" value={formatNumber(newInquiries)} />
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-8 space-y-6">
          {/* Critical action items */}
          <section className="bg-card border border-border rounded-lg overflow-hidden">
            <header className="bg-ink text-paper p-4 flex justify-between items-center">
              <h3 className="text-xs font-display font-bold uppercase tracking-[0.18em]">
                Critical action items
              </h3>
              <span className="text-[10px] font-mono text-paper/50">
                {consentIssues + altMissing + seoMissing} pending
              </span>
            </header>
            <div className="divide-y divide-border">
              {consentIssues > 0 && (
                <ActionRow
                  icon={ShieldAlert}
                  title={`${consentIssues} patient stories need consent confirmation`}
                  subtitle="Required by legal & medical review before publishing."
                  cta="Resolve"
                  href="/admin/patient-stories"
                />
              )}
              {altMissing > 0 && (
                <ActionRow
                  icon={ImageIcon}
                  title={`${altMissing} uploaded images missing alt text`}
                  subtitle="Accessibility compliance deficit. Bulk-edit available."
                  cta="Bulk edit"
                  href="/admin/media"
                />
              )}
              {seoMissing > 0 && (
                <ActionRow
                  icon={FileWarning}
                  title={`${seoMissing} articles missing SEO descriptions`}
                  subtitle="Open the article and add a meta description ≤ 160 chars."
                  cta="Review"
                  href="/admin/articles"
                />
              )}
              {consentIssues === 0 && altMissing === 0 && seoMissing === 0 && (
                <div className="p-8 text-center text-sm text-muted-foreground">
                  No critical action items at this time
                </div>
              )}
            </div>
          </section>

          {/* Articles by status */}
          <section className="bg-card border border-border rounded-lg p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xs font-display font-bold uppercase tracking-[0.18em]">
                Recent articles
              </h3>
              <Link
                to="/admin/articles"
                className="text-[10px] font-mono uppercase tracking-widest text-action hover:underline"
              >
                View all →
              </Link>
            </div>
            <div className="divide-y divide-border -mx-5">
              {articles.slice(0, 5).map((a: any) => (
                <Link
                  key={a.id}
                  to={`/admin/articles/${a.id}`}
                  className="flex items-center justify-between gap-4 px-5 py-3 hover:bg-surface-warm/40 transition-colors"
                >
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium truncate">{a.title}</p>
                    <p className="text-[11px] text-muted-foreground">
                      {a.topic?.name || a.topic} · {a.location?.name || a.location} · {a.author_name || 'Unknown'}
                    </p>
                  </div>
                  <StatusChip status={a.status} />
                  <span className="text-[11px] font-mono text-muted-foreground tabular-nums w-16 text-right">
                    {timeAgo(a.updated_at)}
                  </span>
                </Link>
              ))}
              {articles.length === 0 && (
                <div className="p-8 text-center text-sm text-muted-foreground">
                  No articles yet
                </div>
              )}
            </div>
          </section>
        </div>

        {/* Right column */}
        <div className="lg:col-span-4 space-y-8">
          <section>
            <h3 className="text-[10px] font-mono uppercase tracking-[0.2em] text-muted-foreground mb-4">
              Recent admin activity
            </h3>
            <div className="space-y-4">
              {auditLog.slice(0, 6).map((e: any, i: number) => (
                <div key={e.id} className="flex gap-3">
                  <div
                    className={
                      "size-2 mt-1.5 rounded-full shrink-0 " +
                      (i === 0 ? "bg-action shadow-[0_0_8px_rgba(22,163,74,0.4)]" : "bg-foreground/15")
                    }
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-xs leading-snug">
                      <span className="font-medium">{e.actor_email}</span>{" "}
                      <span className="text-muted-foreground">{e.action}</span>{" "}
                      <span className="font-medium">{e.entity_type}</span>
                    </p>
                    <p className="text-[10px] text-muted-foreground mt-0.5">{timeAgo(e.created_at)}</p>
                  </div>
                </div>
              ))}
              {auditLog.length === 0 && (
                <div className="text-xs text-muted-foreground">No recent activity</div>
              )}
            </div>
            <Link
              to="/admin/audit-log"
              className="block mt-4 text-[10px] font-mono uppercase tracking-widest text-action hover:underline"
            >
              Full audit log →
            </Link>
          </section>

          <section>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-[10px] font-mono uppercase tracking-[0.2em] text-muted-foreground">
                Media strip
              </h3>
              <Link
                to="/admin/media"
                className="text-[10px] font-mono uppercase tracking-widest text-action hover:underline"
              >
                Library →
              </Link>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {media.slice(0, 6).map((m: any, idx: number) => (
                <div
                  key={m.id}
                  className="aspect-square bg-surface-warm border border-border rounded overflow-hidden"
                >
                  {m.url ? (
                    <img src={m.url} alt={m.alt_text || ''} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full grid place-items-center">
                      <span className="text-[8px] font-mono uppercase text-muted-foreground/60">
                        IMG_{String(idx + 1).padStart(2, "0")}
                      </span>
                    </div>
                  )}
                </div>
              ))}
              {media.length === 0 && (
                <div className="col-span-3 p-4 text-center text-xs text-muted-foreground">
                  No media uploaded yet
                </div>
              )}
            </div>
          </section>
        </div>
      </div>
    </PageBody>
  );
}

function Kpi({
  label,
  value,
  delta,
  highlight,
}: {
  label: string;
  value: string;
  delta?: string;
  highlight?: boolean;
}) {
  return (
    <div
      className={
        "p-4 rounded-lg border " +
        (highlight
          ? "bg-card border-action/30 ring-1 ring-action/10"
          : "bg-card border-border")
      }
    >
      <p
        className={
          "text-[10px] uppercase font-mono tracking-widest mb-2 " +
          (highlight ? "text-action" : "text-muted-foreground")
        }
      >
        {label}
      </p>
      <p className="text-2xl font-display font-bold tabular-nums">{value}</p>
      {delta && (
        <p
          className={
            "text-[10px] mt-1.5 " + (highlight ? "text-action/70" : "text-action")
          }
        >
          {delta}
        </p>
      )}
    </div>
  );
}

function ActionRow({
  icon: Icon,
  title,
  subtitle,
  cta,
  href,
}: {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  subtitle: string;
  cta: string;
  href: string;
}) {
  return (
    <div className="p-4 flex items-center justify-between gap-4">
      <div className="flex items-start gap-3 min-w-0">
        <div className="size-8 rounded bg-surface-warm grid place-items-center shrink-0">
          <Icon className="size-3.5 text-foreground/70" />
        </div>
        <div className="min-w-0">
          <p className="text-sm font-medium">{title}</p>
          <p className="text-xs text-muted-foreground">{subtitle}</p>
        </div>
      </div>
      <Button asChild size="sm" className="bg-action text-white hover:bg-action/90 shrink-0">
        <Link to={href}>{cta}</Link>
      </Button>
    </div>
  );
}
