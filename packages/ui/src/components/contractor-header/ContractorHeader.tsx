import { cn } from "../../lib/cn";

/**
 * ComparisonBids_ContractorHeader — white card displaying a contractor's
 * brand logo, two action icons (favourite + more), and a submission timestamp.
 *
 * Mirrors Figma node 9966:274007 (237 × 156, white bg, vertical flow gap 16).
 * 10 sibling instances exist in the file with different contractors — they
 * are data variants of this same structure, exposed via the props below.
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

function StarIcon({ filled }: { filled?: boolean }) {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill={filled ? "#F97316" : "none"} stroke="#F97316" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
    </svg>
  );
}

function MoreIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="#1F2937" stroke="none" aria-hidden="true">
      <circle cx="6" cy="12" r="1.6" />
      <circle cx="12" cy="12" r="1.6" />
      <circle cx="18" cy="12" r="1.6" />
    </svg>
  );
}

function IconButton({ children, onClick, ariaLabel }: { children: React.ReactNode; onClick?: () => void; ariaLabel: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={ariaLabel}
      className="flex h-8 w-8 items-center justify-center rounded-md border border-[#E5E7EB] bg-white transition hover:bg-[#F9FAFB]"
    >
      {children}
    </button>
  );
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
            <img src={logoSrc} alt={contractorName} className="max-h-full max-w-full object-contain" />
          ) : (
            <span className="text-center text-sm font-bold text-[#1F2937]">{contractorName}</span>
          )}
        </div>
        <div className="flex flex-col gap-1.5">
          <IconButton onClick={onStarClick} ariaLabel="Favourite">
            <StarIcon filled={starred} />
          </IconButton>
          <IconButton onClick={onMoreClick} ariaLabel="More options">
            <MoreIcon />
          </IconButton>
        </div>
      </div>

      {/* Bottom: submitted timestamp */}
      <p className="text-xs font-medium text-[#6B7280]">{submittedLabel}</p>
    </div>
  );
}
