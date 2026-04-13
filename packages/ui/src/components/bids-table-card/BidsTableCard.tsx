import { type ReactNode } from "react";
import {
  StarIcon,
  MapPinIcon,
  MoreHorizontalIcon,
  BanknoteIcon,
  TargetIcon,
  ShieldCheckIcon,
  CalendarDaysIcon,
  AwardIcon,
  UsersIcon,
  InfoIcon,
  ClockIcon,
  BookmarkIcon,
  ArrowRightIcon,
} from "../icons/Icons";
import { cn } from "../../lib/cn";

/**
 * BidsTable_Card — single-bid summary card used in the bids comparison list.
 *
 * Mirrors Figma node 81:10621.
 *   Frame:        1184 × 304, vertical, radius 5, padding 16, gap 12
 *   Card bg:      #FFFFFF
 *   Main text:    #374151 / #171717
 *   Links/blue:   #3B82F6
 *   Brand orange: #F97316
 *   View Bid btn: #0A0A0A bg, white text
 *   Pending pill: #FDE047 bg, dark text
 *   Soft bg:      #F9FAFB
 */

export interface BidsTableCardInfoItem {
  icon: ReactNode;
  label: string;
}

export interface BidsTableCardProps {
  companyName: string;
  location: string;
  questionsPending?: number;
  rating: number;
  ratingMax?: number;
  /** URL to a logo image. If omitted, the inline BrightBuild SVG placeholder renders. */
  logoSrc?: string;
  /** Optional override of the 6 info items. */
  info?: BidsTableCardInfoItem[];
  status: string;
  submittedLabel: string;
  selected?: boolean;
  className?: string;
}

const ICON_PROPS = "h-[18px] w-[18px] shrink-0 text-[#3B82F6]";

const DEFAULT_INFO: BidsTableCardInfoItem[] = [
  { icon: <BanknoteIcon className={ICON_PROPS} />, label: "$78,400 · Mid-range" },
  { icon: <TargetIcon className={ICON_PROPS} />, label: "Full scope priced" },
  { icon: <ShieldCheckIcon className={ICON_PROPS} />, label: "Licensed & insured" },
  { icon: <CalendarDaysIcon className={ICON_PROPS} />, label: "10–12 weeks" },
  { icon: <AwardIcon className={ICON_PROPS} />, label: "15 yrs experience" },
  { icon: <UsersIcon className={ICON_PROPS} />, label: "3 kitchen refs" },
];

function Rating({ value, max = 5 }: { value: number; max?: number }) {
  return (
    <div className="flex items-center gap-2">
      <div className="flex items-center gap-0.5">
        {Array.from({ length: max }, (_, i) => (
          <StarIcon
            key={i}
            filled={i < Math.round(value)}
            className="h-5 w-5 text-[#F97316]"
          />
        ))}
      </div>
      <span className="text-sm font-semibold text-[#374151]">
        {value.toFixed(1)}/{max}
      </span>
    </div>
  );
}

/**
 * BrightBuild Renovations inline SVG logo — built to match the Figma raster.
 * Sun rays radiating behind a navy house with chimney + window, and the
 * wordmark "BRIGHTBUILD / RENOVATIONS" below in orange/navy.
 *
 * NOTE: this is a hand-crafted approximation. The real raster needs to be
 * exported from Figma and supplied by the design team — see DRIFT_REPORT.md.
 */
function BrightBuildLogo() {
  const cx = 72;
  const cy = 34;
  const innerR = 18;
  const outerR = 30;
  return (
    <svg
      width="144"
      height="88"
      viewBox="0 0 144 88"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="BrightBuild Renovations"
      className="shrink-0"
    >
      {/* sun rays — only the upper hemisphere is visible behind the house */}
      <g stroke="#F97316" strokeWidth="2.5" strokeLinecap="round">
        {Array.from({ length: 13 }, (_, i) => {
          const angle = -180 + (i * 15);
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
        {/* roof triangle (extends a bit past the body) */}
        <path d="M44 44 L72 22 L100 44 L96 46 L72 26 L48 46 Z" />
        {/* chimney */}
        <rect x="86" y="26" width="5" height="10" />
        {/* house body */}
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

export function BidsTableCard({
  companyName,
  location,
  questionsPending,
  rating,
  ratingMax = 5,
  logoSrc,
  info = DEFAULT_INFO,
  status,
  submittedLabel,
  selected = true,
  className,
}: BidsTableCardProps) {
  return (
    <article
      className={cn(
        "flex w-[1184px] flex-col rounded-md border border-[#E5E7EB] bg-white shadow-sm",
        className
      )}
    >
      {/* Header */}
      <header className="flex items-center gap-4 px-6 py-5">
        <label className="relative flex h-6 w-6 shrink-0 items-center justify-center">
          <input
            type="checkbox"
            defaultChecked={selected}
            aria-label={`Select ${companyName}`}
            className="peer h-6 w-6 cursor-pointer appearance-none rounded-md border-2 border-[#D1D5DB] bg-white transition checked:border-[#3B82F6] checked:bg-[#3B82F6]"
          />
          <svg
            className="pointer-events-none absolute h-4 w-4 text-white opacity-0 peer-checked:opacity-100"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="3.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <polyline points="20 6 9 17 4 12" />
          </svg>
        </label>
        <h3 className="text-[28px] font-bold leading-none tracking-tight text-[#171717]">
          {companyName}
        </h3>
        <div className="ml-3 flex items-center gap-1.5 text-base font-medium text-[#3B82F6]">
          <MapPinIcon className="h-5 w-5" />
          <span>{location}</span>
        </div>
        <div className="ml-auto flex items-center gap-6">
          {questionsPending ? (
            <span className="inline-flex items-center gap-2 rounded-full bg-[#FDE047] py-1 pl-1 pr-3 text-sm font-semibold text-[#171717]">
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#F97316] text-base font-bold text-white">
                {questionsPending}
              </span>
              Questions/notes pending
            </span>
          ) : null}
          <Rating value={rating} max={ratingMax} />
          <button
            type="button"
            aria-label="More options"
            className="text-[#6B7280] transition hover:text-[#374151]"
          >
            <MoreHorizontalIcon className="h-5 w-5" />
          </button>
        </div>
      </header>

      {/* Body */}
      <div className="flex items-center gap-10 px-6 pb-5">
        {logoSrc ? (
          <img
            src={logoSrc}
            alt={companyName}
            className="h-[88px] w-[144px] shrink-0 object-contain"
          />
        ) : (
          <BrightBuildLogo />
        )}
        <div className="grid flex-1 grid-cols-3 gap-x-12 gap-y-4 text-base font-medium text-[#171717]">
          {info.map((item) => (
            <div key={item.label} className="flex items-center gap-2.5">
              {item.icon}
              <span>{item.label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Footer */}
      <footer className="flex items-center gap-6 border-t border-[#F3F4F6] bg-[#F9FAFB] px-6 py-4 text-sm">
        <div className="flex items-center gap-1.5 text-[#4B5563]">
          <InfoIcon className="h-4 w-4" />
          <span className="font-medium">{status}</span>
        </div>
        <div className="flex items-center gap-1.5 text-[#3B82F6]">
          <ClockIcon className="h-4 w-4" />
          <span className="font-medium">{submittedLabel}</span>
        </div>
        <div className="ml-auto flex items-center gap-3">
          <button
            type="button"
            className="inline-flex h-10 items-center gap-2 rounded-md border border-[#D1D5DB] bg-white px-4 text-sm font-semibold text-[#374151] transition hover:bg-[#F3F4F6]"
          >
            Shortlist
            <BookmarkIcon className="h-4 w-4" />
          </button>
          <button
            type="button"
            className="inline-flex h-10 items-center gap-2 rounded-md bg-[#171717] px-5 text-sm font-semibold text-white transition hover:bg-[#0A0A0A]"
          >
            View Bid
            <ArrowRightIcon className="h-4 w-4" strokeWidth={2.5} />
          </button>
        </div>
      </footer>
    </article>
  );
}
