import React from "react";
import { cn } from "@/lib/utils/format";

export function BrandLogo({
  className,
  showSubtitle = true,
  inverted = false,
}: {
  className?: string;
  showSubtitle?: boolean;
  inverted?: boolean;
}) {
  return (
    <span className={cn("inline-flex items-center gap-3", className)}>
      <span
        className={cn(
          "relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border shadow-xs",
          inverted
            ? "border-gold/35 bg-white/10 text-white"
            : "border-primary/20 bg-forest text-white"
        )}
        aria-hidden="true"
      >
        <svg viewBox="0 0 36 36" className="h-6 w-6" fill="none">
          <path
            d="M18 4L6 10.5V18C6 25.4 11.1 31.3 18 33C24.9 31.3 30 25.4 30 18V10.5L18 4Z"
            stroke="#D6B36A"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path
            d="M12.5 23L18 11.5L23.5 23M14.7 19.2H21.3"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </span>
      <span className="flex flex-col leading-tight">
        <span
          className={cn(
            "text-base font-bold tracking-tight",
            inverted ? "text-white" : "text-forest dark:text-white"
          )}
        >
          ACC Community
        </span>
        {showSubtitle ? (
          <span
            className={cn(
              "text-[11px] font-medium",
              inverted ? "text-mint/80" : "text-ink-muted"
            )}
          >
            Student Social Welfare
          </span>
        ) : null}
      </span>
    </span>
  );
}
