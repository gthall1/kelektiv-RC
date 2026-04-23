import { SegmentedBar, type SegmentedBarProps } from "./SegmentedBar";
import { cn } from "../../lib/cn";

/**
 * Comparison_SegmentedBar_Data — wraps SegmentedBar with the
 * left/right dollar amount labels used in the bids comparison view.
 *
 * Mirrors Figma node 9135:7750.
 */
export interface SegmentedBarDataProps extends SegmentedBarProps {
  leftAmount: string;
  rightAmount: string;
  className?: string;
}

export function SegmentedBarData({
  leftAmount,
  rightAmount,
  className,
  ...barProps
}: SegmentedBarDataProps) {
  return (
    <div className={cn("flex w-full items-center gap-10", className)}>
      <span className="shrink-0 text-2xl font-semibold leading-none text-foreground">
        {leftAmount}
      </span>
      <div className="flex-1">
        <SegmentedBar {...barProps} />
      </div>
      <span className="shrink-0 text-2xl font-semibold leading-none text-foreground">
        {rightAmount}
      </span>
    </div>
  );
}
