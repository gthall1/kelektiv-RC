import { type ReactNode } from "react";
import { CheckIcon, WalletIcon, AlertTriangleIcon } from "../icons/Icons";
import { Badge } from "../ui/badge";
import { cn } from "../../lib/cn";
import { SegmentedBarData, type SegmentedBarDataProps } from "../segmented-bar/SegmentedBarData";

/* ============================================================
 * ComparisonBids_BlockRow_by2x — Figma node 9140:7291
 *   1252 wide, two visual variants:
 *     default     → background surface
 *     highlighted → accent-subtle surface
 * ============================================================ */

export interface BlockRow2xProps extends SegmentedBarDataProps {
  icon?: ReactNode;
  label: string;
  highlighted?: boolean;
  className?: string;
}

export function BlockRow2x({
  icon = <WalletIcon className="h-5 w-5 text-foreground" />,
  label,
  highlighted,
  className,
  ...barProps
}: BlockRow2xProps) {
  return (
    <div
      className={cn(
        "flex w-[1252px] items-center gap-6 rounded-md border border-border px-6 py-5",
        highlighted ? "bg-accent-subtle" : "bg-background",
        className
      )}
    >
      <div className="flex w-[260px] shrink-0 items-center gap-3 text-base font-semibold text-foreground">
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

function Cell({ cell }: { cell: BlockRow3xCell }) {
  return (
    <div className="flex flex-1 items-center justify-start gap-2 text-base font-semibold text-foreground">
      {cell.icon}
      <span>{cell.value}</span>
      {cell.subText ? (
        <span className="ml-1 text-sm font-normal text-muted-foreground">
          {cell.subText}
        </span>
      ) : null}
      {cell.badge ? (
        <Badge variant="success" className="ml-2">
          {cell.badge}
        </Badge>
      ) : null}
      {cell.variant === "warning" ? (
        <AlertTriangleIcon filled className="ml-2 h-5 w-5 text-primary" />
      ) : null}
    </div>
  );
}

export function BlockRow3x({
  icon = <CheckIcon className="h-5 w-5 text-success" strokeWidth={3} />,
  label,
  cells,
  highlighted,
  className,
}: BlockRow3xProps) {
  return (
    <div
      className={cn(
        "flex w-[1252px] items-center gap-4 rounded-md border border-border px-4 py-3",
        highlighted ? "bg-accent-subtle" : "bg-background",
        className
      )}
    >
      <div className="flex w-[260px] shrink-0 items-center gap-3 text-base font-semibold text-foreground">
        {icon}
        <span>{label}</span>
      </div>
      <Cell cell={cells[0]} />
      <Cell cell={cells[1]} />
      <Cell cell={cells[2]} />
    </div>
  );
}
