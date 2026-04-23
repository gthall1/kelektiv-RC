import { cn } from "../../lib/cn";

/**
 * Chart — radar / spider chart for comparing contractors across criteria.
 * Mirrors Figma node 9966:770590 (495 × 422).
 *
 * Renders one polygon per series; default colors use the cyan family
 * (cyan-400 / cyan-700) consistent with the rest of Comparison Components.
 */

export interface RadarSeries {
  /** Values per axis (0..1). Length must equal axes.length. */
  values: number[];
  fill?: string;
  stroke?: string;
  strokeWidth?: number;
}

export interface ChartProps {
  axes: string[];
  series: RadarSeries[];
  /** Number of concentric rings. */
  rings?: number;
  width?: number;
  height?: number;
  className?: string;
}

function polygonPoints(values: number[], cx: number, cy: number, r: number) {
  const n = values.length;
  return values
    .map((v, i) => {
      const angle = -Math.PI / 2 + (i * 2 * Math.PI) / n;
      const x = cx + Math.cos(angle) * r * v;
      const y = cy + Math.sin(angle) * r * v;
      return `${x.toFixed(2)},${y.toFixed(2)}`;
    })
    .join(" ");
}

function ringPoints(n: number, cx: number, cy: number, r: number) {
  return polygonPoints(Array(n).fill(1), cx, cy, r);
}

export function Chart({
  axes,
  series,
  rings = 5,
  width = 495,
  height = 422,
  className,
}: ChartProps) {
  const cx = width / 2;
  const cy = height / 2 + 6;
  const r = Math.min(width, height) / 2 - 60;
  const n = axes.length;

  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      className={cn("text-foreground", className)}
      role="img"
      aria-label="Radar comparison chart"
    >
      {/* Concentric rings */}
      {Array.from({ length: rings }, (_, i) => {
        const ringR = (r * (i + 1)) / rings;
        return (
          <polygon
            key={i}
            points={ringPoints(n, cx, cy, ringR)}
            fill="none"
            stroke="#E5E7EB"
            strokeWidth={1}
          />
        );
      })}
      {/* Axis spokes */}
      {axes.map((_, i) => {
        const angle = -Math.PI / 2 + (i * 2 * Math.PI) / n;
        return (
          <line
            key={i}
            x1={cx}
            y1={cy}
            x2={cx + Math.cos(angle) * r}
            y2={cy + Math.sin(angle) * r}
            stroke="#E5E7EB"
            strokeWidth={1}
          />
        );
      })}
      {/* Series polygons */}
      {series.map((s, i) => (
        <polygon
          key={i}
          points={polygonPoints(s.values, cx, cy, r)}
          fill={s.fill ?? (i === 0 ? "rgba(34, 211, 238, 0.4)" : "rgba(14, 116, 144, 0.4)")}
          stroke={s.stroke ?? (i === 0 ? "#22D3EE" : "#0E7490")}
          strokeWidth={s.strokeWidth ?? 2}
        />
      ))}
      {/* Axis labels */}
      {axes.map((label, i) => {
        const angle = -Math.PI / 2 + (i * 2 * Math.PI) / n;
        const labelR = r + 24;
        const x = cx + Math.cos(angle) * labelR;
        const y = cy + Math.sin(angle) * labelR;
        return (
          <text
            key={i}
            x={x}
            y={y}
            textAnchor="middle"
            dominantBaseline="middle"
            fontSize={14}
            fontWeight={500}
            fill="currentColor"
          >
            {label}
          </text>
        );
      })}
    </svg>
  );
}
