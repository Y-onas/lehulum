import { Link } from "react-router";
import { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { Plus, Search, Filter } from "lucide-react";
import { PageBody, PageHeader } from "@/components/admin/app-shell";
import { StatusChip } from "@/components/admin/status-chip";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useApi } from "@/lib/api-client";
import { timeAgo } from "@/lib/format";

const statusLabels: Record<string, string> = {
  draft: "Draft",
  in_review: "In Review",
  needs_medical_review: "Needs Medical Review",
  published: "Published",
  archived: "Archived",
};

export default function ArticlesListPage() {
  const [q, setQ] = useState("");
  const [status, setStatus] = useState<string>("all");
  const { getAuthToken, api } = useApi();

  const { data: articlesData, isLoading } = useQuery({
    queryKey: ['articles'],
    queryFn: async () => {
      const token = await getAuthToken();
      return api.getArticles(token!);
    },
  });

  const articles = (articlesData as any)?.data || [];

  const filtered = useMemo(
    () =>
      articles.filter((a: any) => {
        if (status !== "all" && a.status !== status) return false;
        const searchStr = `${a.title} ${a.author_name || ''} ${a.location?.name || ''}`.toLowerCase();
        if (q && !searchStr.includes(q.toLowerCase())) return false;
        return true;
      }),
    [articles, q, status],
  );

  return (
    <PageBody>
      <PageHeader
        eyebrow="Content"
        title="Articles"
        description="Long-form stories, field reports, and editorial pieces."
        actions={
          <Button asChild className="bg-action text-white hover:bg-action/90">
            <Link to="/admin/articles/new">
              <Plus className="size-3.5" /> New article
            </Link>
          </Button>
        }
      />

      <div className="flex flex-col md:flex-row md:items-center gap-3 mb-4">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-3.5 text-muted-foreground" />
          <Input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search title, author, location…"
            className="pl-9 bg-card border-border"
          />
        </div>
        <Select value={status} onValueChange={setStatus}>
          <SelectTrigger className="w-[200px] bg-card">
            <Filter className="size-3.5 text-muted-foreground" />
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All statuses</SelectItem>
            {Object.entries(statusLabels).map(([k, label]) => (
              <SelectItem key={k} value={k}>
                {label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <div className="text-[11px] font-mono text-muted-foreground ml-auto">
          {filtered.length} of {articles.length}
        </div>
      </div>

      <div className="bg-card border border-border rounded-lg overflow-hidden">
        <table className="w-full text-left text-sm">
          <thead className="bg-surface-warm/40 border-b border-border text-muted-foreground">
            <tr>
              <th className="px-4 py-3 font-mono text-[10px] uppercase tracking-widest font-medium">Title</th>
              <th className="px-4 py-3 font-mono text-[10px] uppercase tracking-widest font-medium">Topic</th>
              <th className="px-4 py-3 font-mono text-[10px] uppercase tracking-widest font-medium">Status</th>
              <th className="px-4 py-3 font-mono text-[10px] uppercase tracking-widest font-medium">Author</th>
              <th className="px-4 py-3 font-mono text-[10px] uppercase tracking-widest font-medium text-right">
                Updated
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {isLoading ? (
              <tr>
                <td colSpan={5} className="px-4 py-10 text-center text-sm text-muted-foreground">
                  Loading articles...
                </td>
              </tr>
            ) : filtered.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-10 text-center text-sm text-muted-foreground">
                  No articles match your filters.
                </td>
              </tr>
            ) : (
              filtered.map((a: any) => (
                <tr key={a.id} className="hover:bg-surface-warm/30 transition-colors">
                  <td className="px-4 py-3">
                    <Link
                      to={`/admin/articles/${a.id}`}
                      className="font-medium hover:text-action transition-colors"
                    >
                      {a.title}
                    </Link>
                    <p className="text-[11px] text-muted-foreground mt-0.5 line-clamp-1">{a.excerpt}</p>
                  </td>
                  <td className="px-4 py-3 text-muted-foreground text-xs">{a.topic?.name || a.topic}</td>
                  <td className="px-4 py-3">
                    <StatusChip status={a.status} />
                  </td>
                  <td className="px-4 py-3 text-muted-foreground text-xs">{a.author_name || 'Unknown'}</td>
                  <td className="px-4 py-3 text-right text-muted-foreground text-[11px] font-mono tabular-nums">
                    {timeAgo(a.updated_at)}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </PageBody>
  );
}
