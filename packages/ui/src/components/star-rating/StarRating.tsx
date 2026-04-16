import { StarIcon } from "../icons/Icons";
import { cn } from "../../lib/cn";

/**
 * Shared 5-star rating primitive. Used in both read-only and interactive modes.
 *
 * Read-only (BidsTableCard):
 *   <StarRating value={4.5} showValue />
 *
 * Interactive (BlockContainer / RateColumn):
 *   <StarRating value={rating} onChange={setRating} size="lg" emptyColor="text-[#D1D5DB]" />
 *
 * Consolidates the two near-duplicate rating implementations that previously
 * lived inline in BidsTableCard and BlockContainer, and routes them through
 * the shared StarIcon from components/icons/Icons.tsx so there is exactly
 * one place to swap the Figma-exported glyph when the asset bundle lands.
 */

export interface StarRatingProps {
  /** Current rating value. May be fractional for read-only display. */
  value: number;
  /** Max rating. Defaults to 5. */
  max?: number;
  /** Size bucket. Each maps to a Tailwind size class pair. */
  size?: "sm" | "md" | "lg";
  /** When provided, the component renders interactive star buttons. */
  onChange?: (next: number) => void;
  /** Filled star color. Defaults to the brand orange. */
  filledColor?: string;
  /** Empty star color. Defaults to transparent with orange stroke. */
  emptyColor?: string;
  /** Show a "4.5/5" numeric label after the stars. */
  showValue?: boolean;
  className?: string;
  /** aria-label for the whole rating (required when interactive). */
  label?: string;
}

const SIZE_CLASSES: Record<NonNullable<StarRatingProps["size"]>, string> = {
  sm: "h-4 w-4",
  md: "h-5 w-5",
  lg: "h-6 w-6",
};

const LABEL_SIZE: Record<NonNullable<StarRatingProps["size"]>, string> = {
  sm: "text-xs",
  md: "text-sm",
  lg: "text-base",
};

export function StarRating({
  value,
  max = 5,
  size = "md",
  onChange,
  filledColor = "text-[#F97316]",
  emptyColor = "text-[#D1D5DB]",
  showValue = false,
  className,
  label,
}: StarRatingProps) {
  const interactive = typeof onChange === "function";
  const rounded = Math.round(value);

  return (
    <div
      role={interactive ? "radiogroup" : "img"}
      aria-label={label ?? `Rating ${value.toFixed(1)} of ${max}`}
      className={cn("flex items-center gap-2", className)}
    >
      <div className="flex items-center gap-0.5">
        {Array.from({ length: max }, (_, i) => {
          const filled = i < rounded;
          const iconClass = cn(SIZE_CLASSES[size], filled ? filledColor : emptyColor);
          if (interactive) {
            return (
              <button
                key={i}
                type="button"
                role="radio"
                aria-checked={filled}
                aria-label={`Rate ${i + 1} stars`}
                onClick={() => onChange?.(i + 1)}
                className="transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6]"
              >
                <StarIcon filled={filled} className={iconClass} />
              </button>
            );
          }
          return <StarIcon key={i} filled={filled} className={iconClass} />;
        })}
      </div>
      {showValue ? (
        <span className={cn("font-semibold text-[#374151]", LABEL_SIZE[size])}>
          {value.toFixed(1)}/{max}
        </span>
      ) : null}
    </div>
  );
}
