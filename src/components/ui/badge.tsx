import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils/format";

const badgeVariants = cva(
  "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium",
  {
    variants: {
      variant: {
        default: "bg-surface-subtle text-ink-secondary border border-line",
        primary: "bg-surface-tint text-forest border border-primary/15",
        success: "bg-success/12 text-success border border-success/20",
        warning: "bg-warning/15 text-warning border border-warning/25",
        danger: "bg-danger/12 text-danger border border-danger/20",
        gold: "bg-gold/20 text-forest border border-gold/40",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}
