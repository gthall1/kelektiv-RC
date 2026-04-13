import { type ReactNode } from "react";
import { cn } from "../../lib/cn";

/**
 * Bids_Comparison_Footer — sticky dark-navy footer bar with action buttons.
 * Mirrors Figma node 9966:273285.
 *
 *  Background:    #0F2A3E (deep navy)
 *  Prompt text:   light slate
 *  Primary CTA:   #F97316 orange
 *  Secondary CTA: white bg, dark text
 */

export interface ComparisonFooterProps {
  prompt?: string;
  actions?: ReactNode;
  leadingAction?: ReactNode;
  className?: string;
}

export function ComparisonFooter({
  prompt,
  actions,
  leadingAction,
  className,
}: ComparisonFooterProps) {
  return (
    <footer
      className={cn(
        "flex w-full items-center gap-4 rounded-md bg-[#0F2A3E] px-6 py-5 text-white",
        className
      )}
    >
      {leadingAction}
      {prompt ? (
        <span className="ml-2 mr-auto text-base font-medium text-[#CBD5E1]">{prompt}</span>
      ) : (
        <div className="ml-auto" />
      )}
      <div className="flex items-center gap-3">{actions}</div>
    </footer>
  );
}

export function FooterPrimaryButton({
  children,
  onClick,
}: {
  children: ReactNode;
  onClick?: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex h-10 items-center rounded-md bg-[#F97316] px-5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#EA580C]"
    >
      {children}
    </button>
  );
}

export function FooterSecondaryButton({
  children,
  onClick,
}: {
  children: ReactNode;
  onClick?: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex h-10 items-center rounded-md bg-white px-5 text-sm font-semibold text-[#0F2A3E] shadow-sm transition hover:bg-[#F3F4F6]"
    >
      {children}
    </button>
  );
}
