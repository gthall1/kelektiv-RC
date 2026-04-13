import { type ReactNode } from "react";
import { CheckIcon, WalletIcon, AlertTriangleIcon } from "../icons/Icons";
import { cn } from "../../lib/cn";
import { SegmentedBarData, type SegmentedBarDataProps } from "../segmented-bar/SegmentedBarData";

/* ============================================================
 * ComparisonBids_BlockRow_by2x — Figma node 9140:7291
 *   1252 wide, two visual variants:
 *     default     → white bg
 *     highlighted → #EFF8FF (very light blue tint)
 * ============================================================ */

export interface BlockRow2xProps extends SegmentedBarDataProps {
  icon?: ReactNode;
  label: string;
  highlighted?: boolean;
  className?: string;
}

export function BlockRow2x({
  icon = <WalletIcon className="h-5 w-5 text-[#374151]" />,
  label,
  highlighted,
  className,
  ...barProps
}: BlockRow2xProps) {
  return (
    <div
      className={cn(
        "flex w-[1252px] items-center gap-6 rounded-md border border-[#E5E7EB] px-6 py-5",
        highlighted ? "bg-[#EFF8FF]" : "bg-white",
        className
      )}
    >
      <div className="flex w-[260px] shrink-0 items-center gap-3 text-base font-semibold text-[#374151]">
        {icon}
        <span>{label}</span>
      </div>
      <div className="flex-1">
        <SegmentedBarData {...barProps} />
      </div>
    </div>
  );
}

/* ============================================================
 * ComparisonBids_BlockRow_by3x — Figma node 9569:21532
 *   1252 wide, padding 16, gap 8.
 *   Each cell: optional icon + value + optional sub-text + optional badge
 *   Variants: default | winner (Fastest pill) | warning (alert triangle)
 * ============================================================ */

export interface BlockRow3xCell {
  value: ReactNode;
  subText?: string;
  icon?: ReactNode;
  badge?: string;
  variant?: "default" | "winner" | "warning";
}

export interface BlockRow3xProps {
  icon?: ReactNode;
  label: string;
  cells: [BlockRow3xCell, BlockRow3xCell, BlockRow3xCell];
  highlighted?: boolean;
  className?: string;
}

function FastestBadge({ label = "Fastest" }: { label?: string }) {
  return (
    <span className="ml-2 inline-flex items-center rounded-full bg-[#DCFCE7] px-2.5 py-0.5 text-xs font-semibold text-[#15803D]">
      {label}
    </span>
  );
}

function Cell({ cell }: { cell: BlockRow3xCell }) {
  return (
    <div className="flex flex-1 items-center justify-start gap-2 text-base font-semibold text-[#374151]">
      {cell.icon}
      <span>{cell.value}</span>
      {cell.subText ? (
        <span className="ml-1 text-sm font-normal text-[#6B7280]">{cell.subText}</span>
      ) : null}
      {cell.badge ? <FastestBadge label={cell.badge} /> : null}
      {cell.variant === "warning" ? (
        <AlertTriangleIcon filled className="ml-2 h-5 w-5 text-[#F97316]" />
      ) : null}
    </div>
  );
}

export function BlockRow3x({
  icon = <CheckIcon className="h-5 w-5 text-[#22C55E]" strokeWidth={3} />,
  label,
  cells,
  highlighted,
  className,
}: BlockRow3xProps) {
  return (
    <div
      className={cn(
        "flex w-[1252px] items-center gap-4 rounded-md border border-[#E5E7EB] px-4 py-3",
        highlighted ? "bg-[#EFF8FF]" : "bg-white",
        className
      )}
    >
      <div className="flex w-[260px] shrink-0 items-center gap-3 text-base font-semibold text-[#374151]">
        {icon}
        <span>{label}</span>
      </div>
      <Cell cell={cells[0]} />
      <Cell cell={cells[1]} />
      <Cell cell={cells[2]} />
    </div>
  );
}
