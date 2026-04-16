import { type ReactNode } from "react";
import { Button, type ButtonProps } from "../ui/button";
import { cn } from "../../lib/cn";

/**
 * Bids_Comparison_Footer — sticky dark-navy footer bar with action buttons.
 * Mirrors Figma node 9966:273285.
 *
 *  Background:    #0F2A3E (deep navy)
 *  Prompt text:   light slate
 *  Primary CTA:   orange (Button variant="primary")
 *  Secondary CTA: white bg, dark text (Button variant="secondary")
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
  ...props
}: Omit<ButtonProps, "variant">) {
  return (
    <Button variant="primary" onClick={onClick} {...props}>
      {children}
    </Button>
  );
}

export function FooterSecondaryButton({
  children,
  onClick,
  ...props
}: Omit<ButtonProps, "variant">) {
  return (
    <Button variant="secondary" onClick={onClick} {...props}>
      {children}
    </Button>
  );
}
