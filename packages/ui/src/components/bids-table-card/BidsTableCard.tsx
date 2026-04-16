import { type ReactNode } from "react";
import {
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
import { Checkbox } from "../ui/checkbox";
import { Button } from "../ui/button";
import { Badge } from "../ui/badge";
import { StarRating } from "../star-rating/StarRating";
import { IconText } from "../icon-text/IconText";
import { BrightBuildLogo } from "../placeholder-logo/BrightBuildLogo";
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
 *   View Bid btn: shadcn Button variant="default"
 *   Pending pill: shadcn Badge variant="pending"
 *
 * Composition layers used (all shared so the file stays small):
 *   - Checkbox, Button, Badge        from the shadcn primitive layer (§3c)
 *   - StarRating                     shared 5-star component
 *   - IconText                       shared "icon + text" row
 *   - BrightBuildLogo                shared pending-asset placeholder
 *   - Icons from components/icons    single source for every glyph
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
  /** URL to a logo image. If omitted, the BrightBuild pending-asset placeholder renders. */
  logoSrc?: string;
  /** Optional override of the 6 info items. */
  info?: BidsTableCardInfoItem[];
  status: string;
  submittedLabel: string;
  selected?: boolean;
  className?: string;
}

const INFO_ICON_CLASS = "h-[18px] w-[18px] shrink-0 text-[#3B82F6]";

const DEFAULT_INFO: BidsTableCardInfoItem[] = [
  { icon: <BanknoteIcon className={INFO_ICON_CLASS} />, label: "$78,400 · Mid-range" },
  { icon: <TargetIcon className={INFO_ICON_CLASS} />, label: "Full scope priced" },
  { icon: <ShieldCheckIcon className={INFO_ICON_CLASS} />, label: "Licensed & insured" },
  { icon: <CalendarDaysIcon className={INFO_ICON_CLASS} />, label: "10–12 weeks" },
  { icon: <AwardIcon className={INFO_ICON_CLASS} />, label: "15 yrs experience" },
  { icon: <UsersIcon className={INFO_ICON_CLASS} />, label: "3 kitchen refs" },
];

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
        <Checkbox
          defaultChecked={selected}
          aria-label={`Select ${companyName}`}
        />
        <h3 className="text-[28px] font-bold leading-none tracking-tight text-[#171717]">
          {companyName}
        </h3>
        <IconText
          icon={<MapPinIcon className="h-5 w-5" />}
          gap="gap-1.5"
          className="ml-3 text-base font-medium text-[#3B82F6]"
        >
          {location}
        </IconText>
        <div className="ml-auto flex items-center gap-6">
          {questionsPending ? (
            <Badge variant="pending" className="gap-2 py-1 pl-1 pr-3 text-sm">
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#F97316] text-base font-bold text-white">
                {questionsPending}
              </span>
              Questions/notes pending
            </Badge>
          ) : null}
          <StarRating value={rating} max={ratingMax} showValue />
          <Button variant="ghost" size="icon" aria-label="More options">
            <MoreHorizontalIcon className="h-5 w-5" />
          </Button>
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
          <BrightBuildLogo className="shrink-0" />
        )}
        <div className="grid flex-1 grid-cols-3 gap-x-12 gap-y-4 text-base font-medium text-[#171717]">
          {info.map((item) => (
            <IconText key={item.label} icon={item.icon}>
              {item.label}
            </IconText>
          ))}
        </div>
      </div>

      {/* Footer */}
      <footer className="flex items-center gap-6 border-t border-[#F3F4F6] bg-[#F9FAFB] px-6 py-4 text-sm">
        <IconText
          icon={<InfoIcon className="h-4 w-4" />}
          gap="gap-1.5"
          className="text-[#4B5563]"
        >
          <span className="font-medium">{status}</span>
        </IconText>
        <IconText
          icon={<ClockIcon className="h-4 w-4" />}
          gap="gap-1.5"
          className="text-[#3B82F6]"
        >
          <span className="font-medium">{submittedLabel}</span>
        </IconText>
        <div className="ml-auto flex items-center gap-3">
          <Button variant="outline">
            Shortlist
            <BookmarkIcon className="h-4 w-4" />
          </Button>
          <Button variant="default">
            View Bid
            <ArrowRightIcon className="h-4 w-4" strokeWidth={2.5} />
          </Button>
        </div>
      </footer>
    </article>
  );
}
