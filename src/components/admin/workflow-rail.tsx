import { Link } from "@tanstack/react-router";
import { articles, statusLabel, type ArticleStatus } from "@/data/mocks";
import { timeAgo } from "@/lib/format";

const STAGES: { key: ArticleStatus; tone: "neutral" | "action" | "warn" }[] = [
  { key: "draft", tone: "neutral" },
  { key: "in_review", tone: "neutral" },
  { key: "needs_medical_review", tone: "action" },
  { key: "approved", tone: "neutral" },
  { key: "scheduled", tone: "neutral" },
  { key: "published", tone: "neutral" },
];

export function WorkflowRail() {
  return (
    <aside className="hidden xl:flex w-72 border-r border-border bg-surface-warm/20 flex-col shrink-0">
      <header className="p-4 border-b border-border flex items-center justify-between">
        <h2 className="font-display font-bold text-xs uppercase tracking-[0.18em]">Article Pipeline</h2>
        <span className="text-[10px] font-mono text-muted-foreground">{articles.length}</span>
      </header>
      <div className="flex-1 overflow-y-auto p-4 space-y-6">
        {STAGES.map((stage) => {
          const items = articles.filter((a) => a.status === stage.key);
          if (items.length === 0) return null;
          return (
            <section key={stage.key}>
              <header className="flex justify-between items-center mb-3">
                <span
                  className={
                    "text-[10px] font-mono px-1.5 py-0.5 rounded uppercase tracking-widest " +
                    (stage.tone === "action"
                      ? "bg-action/10 text-action"
                      : "bg-foreground/5 text-muted-foreground")
                  }
                >
                  {statusLabel[stage.key]} ({items.length})
                </span>
              </header>
              <div className="space-y-2">
                {items.slice(0, 3).map((a) => (
                  <Link
                    key={a.id}
                    to="/articles/$id"
                    params={{ id: a.id }}
                    className={
                      "block p-3 rounded border bg-card shadow-xs hover:shadow-sm transition-shadow relative overflow-hidden " +
                      (stage.tone === "action" ? "border-action/20" : "border-border")
                    }
                  >
                    {stage.tone === "action" && (
                      <div className="absolute left-0 top-0 bottom-0 w-1 bg-action" />
                    )}
                    <p className="text-xs font-medium leading-snug line-clamp-2">{a.title}</p>
                    <p className="text-[10px] text-muted-foreground mt-1">{timeAgo(a.updatedAt)}</p>
                  </Link>
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </aside>
  );
}
