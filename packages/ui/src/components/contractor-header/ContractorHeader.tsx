"use client";

import { StarIcon, MoreHorizontalIcon } from "../icons/Icons";
import { Card } from "../ui/card";
import { Button } from "../ui/button";
import { cn } from "../../lib/cn";

/**
 * ComparisonBids_ContractorHeader — card displaying a contractor's
 * brand logo, two action buttons (favourite + more), and a timestamp.
 *
 * Mirrors Figma node 9966:274007 (237 × 156). 10 sibling instances
 * exist in the file with different contractors, exposed as data variants.
 *
 * Built on shared primitives (shadcn Card, shadcn Button with size="icon")
 * and semantic tokens only. No raw hex values.
 */

export interface ContractorHeaderProps {
  /** URL to the contractor's logo image. */
  logoSrc?: string;
  /** Alt text / contractor name (used as fallback when no logo image). */
  contractorName: string;
  /** Submission timestamp e.g. "Submitted 6 days ago". */
  submittedLabel: string;
  /** Whether the favourite/star icon is filled. */
  starred?: boolean;
  onStarClick?: () => void;
  onMoreClick?: () => void;
  className?: string;
}

export function ContractorHeader({
  logoSrc,
  contractorName,
  submittedLabel,
  starred,
  onStarClick,
  onMoreClick,
  className,
}: ContractorHeaderProps) {
  return (
    <Card className={cn("flex w-[237px] flex-col gap-4 p-3", className)}>
      {/* Top row: logo + icon column */}
      <div className="flex items-start gap-2">
        <div className="flex h-[88px] flex-1 items-center justify-center overflow-hidden">
          {logoSrc ? (
            <img
              src={logoSrc}
              alt={contractorName}
              className="max-h-full max-w-full object-contain"
            />
          ) : (
            <span className="text-center text-sm font-bold text-foreground">
              {contractorName}
            </span>
          )}
        </div>
        <div className="flex flex-col gap-1.5">
          <Button
            variant="outline"
            size="icon"
            onClick={onStarClick}
            aria-label="Favourite"
            className="h-8 w-8"
          >
            <StarIcon
              filled={starred}
              className="h-5 w-5 text-primary"
              strokeWidth={2}
            />
          </Button>
          <Button
            variant="outline"
            size="icon"
            onClick={onMoreClick}
            aria-label="More options"
            className="h-8 w-8"
          >
            <MoreHorizontalIcon className="h-5 w-5 text-foreground" />
          </Button>
        </div>
      </div>

      {/* Bottom: submitted timestamp */}
      <p className="text-xs font-medium text-muted-foreground">{submittedLabel}</p>
    </Card>
  );
}
