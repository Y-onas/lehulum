import { statusLabel, type ArticleStatus } from "@/data/mocks";

const TONES: Record<ArticleStatus, string> = {
  draft: "bg-foreground/5 text-muted-foreground",
  in_review: "bg-foreground/8 text-foreground/80",
  needs_medical_review: "bg-action/10 text-action",
  needs_consent_review: "bg-amber-500/10 text-amber-700 dark:text-amber-400",
  approved: "bg-foreground/8 text-foreground",
  scheduled: "bg-foreground/8 text-foreground/80",
  published: "bg-action/10 text-action",
  archived: "bg-foreground/5 text-muted-foreground line-through",
};

export function StatusChip({ status }: { status: ArticleStatus }) {
  return (
    <span
      className={
        "inline-flex items-center px-2 py-0.5 rounded text-[10px] font-mono uppercase tracking-wider " +
        TONES[status]
      }
    >
      {statusLabel[status]}
    </span>
  );
}
