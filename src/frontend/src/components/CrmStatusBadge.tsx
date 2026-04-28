// Extended Badge variants for CRM statuses
import { cn } from "@/lib/utils";

type BadgeVariant =
  | "new"
  | "contacted"
  | "qualified"
  | "negotiating"
  | "won"
  | "lost"
  | "todo"
  | "inProgress"
  | "completed"
  | "low"
  | "medium"
  | "high"
  | "admin"
  | "user";

const variantStyles: Record<BadgeVariant, string> = {
  new: "bg-primary/10 text-primary border-primary/20",
  contacted: "bg-accent/10 text-accent border-accent/20",
  qualified: "bg-chart-3/10 text-chart-3 border-chart-3/20",
  negotiating: "bg-chart-5/10 text-chart-5 border-chart-5/20",
  won: "bg-chart-4/10 text-chart-4 border-chart-4/20",
  lost: "bg-destructive/10 text-destructive border-destructive/20",
  todo: "bg-muted text-muted-foreground border-border",
  inProgress: "bg-accent/10 text-accent border-accent/20",
  completed: "bg-chart-4/10 text-chart-4 border-chart-4/20",
  low: "bg-muted text-muted-foreground border-border",
  medium: "bg-accent/10 text-accent border-accent/20",
  high: "bg-destructive/10 text-destructive border-destructive/20",
  admin: "bg-primary/10 text-primary border-primary/20",
  user: "bg-secondary text-secondary-foreground border-border",
};

interface StatusBadgeProps {
  variant: BadgeVariant;
  label: string;
  className?: string;
}

export function StatusBadge({ variant, label, className }: StatusBadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border",
        variantStyles[variant],
        className,
      )}
    >
      {label}
    </span>
  );
}
