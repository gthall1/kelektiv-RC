import { StarIcon, MoreHorizontalIcon } from "../icons/Icons";
import { Button } from "../ui/button";
import { cn } from "../../lib/cn";

/**
 * ComparisonBids_ContractorHeader — white card displaying a contractor's
 * brand logo, two action icons (favourite + more), and a submission timestamp.
 *
 * Mirrors Figma node 9966:274007 (237 × 156, white bg, vertical flow gap 16).
 * 10 sibling instances exist in the file with different contractors — they
 * are data variants of this same structure, exposed via the props below.
 *
 * Built on shared components:
 *   - StarIcon, MoreHorizontalIcon from components/icons/Icons.tsx (single source)
 *   - Button variant="outline" size="icon" from the shadcn primitive layer (§3c)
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
    <div
      className={cn(
        "flex w-[237px] flex-col gap-4 rounded-md border border-[#E5E7EB] bg-white p-3",
        className
      )}
    >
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
            <span className="text-center text-sm font-bold text-[#1F2937]">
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
              className="h-5 w-5 text-[#F97316]"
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
            <MoreHorizontalIcon className="h-5 w-5 text-[#1F2937]" />
          </Button>
        </div>
      </div>

      {/* Bottom: submitted timestamp */}
      <p className="text-xs font-medium text-[#6B7280]">{submittedLabel}</p>
    </div>
  );
}
