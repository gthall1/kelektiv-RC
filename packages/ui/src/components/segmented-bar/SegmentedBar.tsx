import { cn } from "../../lib/cn";

/**
 * SegmentedBar — divergent / bipolar range bar.
 *
 * Mirrors Figma component "SegmentedBar" (node 9140:5383) from the
 * "Comparison Components" frame in `RC - UX/UI + Shadcn`.
 *
 * The bar visualises a value that can be negative (dark-teal) or
 * positive (bright-cyan), centred on zero. Hatched panels at each
 * end indicate the over-/under-flow regions. Triangles flag the
 * direction of the value (green down on the left, red up on the right).
 *
 * Two Figma variants exist:
 *  - "Default" — flat colored bands
 *  - "Phase"   — colored bands divided by vertical tick marks
 */

export type SegmentedBarVariant = "default" | "phase";

export interface SegmentedBarTick {
  /** Value the tick sits at (in the bar's domain). */
  value: number;
  /** Label rendered under the tick (e.g. "100k"). */
  label: string;
}

export interface SegmentedBarProps {
  /** Domain min — values below this are in the left overflow band. */
  min: number;
  /** Domain max — values above this are in the right overflow band. */
  max: number;
  /** Lower bound of the colored span (inclusive of negative side). */
  negativeFrom: number;
  /** Upper bound of the colored span (inclusive of positive side). */
  positiveTo: number;
  /** Tick labels shown beneath the bar. */
  ticks: SegmentedBarTick[];
  /** Visual variant. */
  variant?: SegmentedBarVariant;
  /** Number of phase divisions inside each colored band (Phase variant). */
  phaseDivisions?: number;
  className?: string;
}

function pct(value: number, min: number, max: number): number {
  return ((value - min) / (max - min)) * 100;
}

function Triangle({ direction, color }: { direction: "up" | "down"; color: string }) {
  // 0 0  →  size,0  →  size/2,size  (down)  /  size/2,0  →  0,size  →  size,size  (up)
  const size = 18;
  const points =
    direction === "down"
      ? `0,2 ${size},2 ${size / 2},${size}`
      : `${size / 2},0 ${size},${size - 2} 0,${size - 2}`;
  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${size} ${size}`}
      aria-hidden="true"
      className="shrink-0"
    >
      <polygon points={points} fill={color} />
    </svg>
  );
}

export function SegmentedBar({
  min,
  max,
  negativeFrom,
  positiveTo,
  ticks,
  variant = "default",
  phaseDivisions = 4,
  className,
}: SegmentedBarProps) {
  const zero = pct(0, min, max);
  const negStart = pct(negativeFrom, min, max);
  const posEnd = pct(positiveTo, min, max);

  // Hatched overflow: gray-500 base with gray-300 diagonal stripes.
  const overflowStripe = `repeating-linear-gradient(45deg, #6B7280 0 6px, #D1D5DB 6px 9px)`;

  // Phase variant draws gray-300 vertical tick marks inside each colored band.
  const phaseDivider = `repeating-linear-gradient(to right, transparent 0 calc(100% / ${phaseDivisions} - 1px), #D1D5DB calc(100% / ${phaseDivisions} - 1px) calc(100% / ${phaseDivisions}))`;

  return (
    <div className={cn("flex w-full flex-col gap-1.5 text-white", className)} data-variant={variant}>
      {/* Row 1: triangles + bar */}
      <div className="flex h-9 items-center gap-4">
        <Triangle direction="down" color="#22C55E" />

        <div
          className="relative h-[18px] flex-1 overflow-hidden"
          style={{ borderRadius: "var(--radius-segmented-bar)" }}
        >
          {/* Full hatched background (visible in the overflow regions) */}
          <div className="absolute inset-0" style={{ background: overflowStripe }} />

          {/* Negative (cyan-700) band: from negativeFrom → 0 */}
          <div
            className="absolute inset-y-0"
            style={{
              left: `${negStart}%`,
              width: `${zero - negStart}%`,
              background: "#0E7490",
              backgroundImage: variant === "phase" ? phaseDivider : undefined,
            }}
          />

          {/* Positive (cyan-400) band: from 0 → positiveTo */}
          <div
            className="absolute inset-y-0"
            style={{
              left: `${zero}%`,
              width: `${posEnd - zero}%`,
              background: "#22D3EE",
              backgroundImage: variant === "phase" ? phaseDivider : undefined,
            }}
          />
        </div>

        <Triangle direction="up" color="#DC2626" />
      </div>

      {/* Row 2: tick labels */}
      <div className="relative ml-[34px] mr-[34px] h-4 text-[11px] font-medium leading-none">
        {ticks.map((t) => (
          <div
            key={`${t.value}-${t.label}`}
            className="absolute -translate-x-1/2 text-center"
            style={{ left: `${pct(t.value, min, max)}%`, color: "#D1D5DB" }}
          >
            <span className="mb-0.5 block h-1 w-px bg-[#D1D5DB] mx-auto" />
            {t.label}
          </div>
        ))}
      </div>
    </div>
  );
}
