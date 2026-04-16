/**
 * BrightBuild Renovations inline SVG logo — clearly-marked pending-asset
 * placeholder that matches the Figma raster as closely as possible.
 *
 * This file carries `data-pending-asset="true"` so a global find-and-replace
 * can identify every placeholder once the design team exports the real
 * contractor logo bundle. Replacement procedure is identical to Icons.tsx:
 *   1. Drop the real SVG/PNG file into `packages/ui/src/assets/logos/`.
 *   2. Replace the body of this file with the imported asset.
 *   3. Remove the `data-pending-asset` attribute.
 *   4. Re-run the Verifier on every chunk that renders BidsTableCard.
 *
 * Previously inline in BidsTableCard.tsx. Extracted as a reusable component
 * so the BidsTableCard file stays focused on layout and so the placeholder
 * can be reused anywhere BrightBuild needs to render.
 */

import { type SVGProps } from "react";

export interface BrightBuildLogoProps extends SVGProps<SVGSVGElement> {
  width?: number;
  height?: number;
}

export function BrightBuildLogo({
  width = 144,
  height = 88,
  className,
  ...rest
}: BrightBuildLogoProps) {
  const cx = 72;
  const cy = 34;
  const innerR = 18;
  const outerR = 30;
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 144 88"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="BrightBuild Renovations"
      className={className}
      data-pending-asset="true"
      {...rest}
    >
      {/* sun rays — upper hemisphere only, behind the house */}
      <g stroke="#F97316" strokeWidth="2.5" strokeLinecap="round">
        {Array.from({ length: 13 }, (_, i) => {
          const angle = -180 + i * 15;
          const rad = (angle * Math.PI) / 180;
          const x1 = cx + Math.cos(rad) * innerR;
          const y1 = cy + Math.sin(rad) * innerR;
          const x2 = cx + Math.cos(rad) * outerR;
          const y2 = cy + Math.sin(rad) * outerR;
          return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} />;
        })}
      </g>

      {/* navy house with roof + chimney */}
      <g fill="#1E3A8A">
        <path d="M44 44 L72 22 L100 44 L96 46 L72 26 L48 46 Z" />
        <rect x="86" y="26" width="5" height="10" />
        <rect x="50" y="44" width="44" height="20" />
      </g>

      {/* window */}
      <g>
        <rect x="64" y="48" width="16" height="14" fill="#FBBF24" />
        <line x1="72" y1="48" x2="72" y2="62" stroke="#1E3A8A" strokeWidth="2" />
        <line x1="64" y1="55" x2="80" y2="55" stroke="#1E3A8A" strokeWidth="2" />
      </g>

      {/* wordmark */}
      <text
        x="72"
        y="76"
        textAnchor="middle"
        fontFamily="Inter, sans-serif"
        fontWeight="800"
        fontSize="11"
        fill="#1E3A8A"
        letterSpacing="0.5"
      >
        BrightBuild
      </text>
      <text
        x="72"
        y="86"
        textAnchor="middle"
        fontFamily="Inter, sans-serif"
        fontWeight="700"
        fontSize="7"
        fill="#F97316"
        letterSpacing="1.2"
      >
        RENOVATIONS
      </text>
    </svg>
  );
}
