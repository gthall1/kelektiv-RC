"use client";

import { type ReactNode } from "react";
import { Button, type ButtonProps } from "../ui/button";
import { cn } from "../../lib/cn";

/**
 * Bids_Comparison_Footer — sticky footer bar with action buttons.
 * Mirrors Figma node 9966:273285.
 *
 *  Background:    bg-secondary (deep navy from the secondary token)
 *  Prompt text:   muted-foreground on secondary surface
 *  Primary CTA:   Button variant="primary"
 *  Secondary CTA: Button variant="secondary"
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
        "flex w-full items-center gap-4 rounded-md bg-secondary px-6 py-5 text-secondary-foreground",
        className
      )}
    >
      {leadingAction}
      {prompt ? (
        <span className="ml-2 mr-auto text-base font-medium text-secondary-foreground/80">
          {prompt}
        </span>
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
