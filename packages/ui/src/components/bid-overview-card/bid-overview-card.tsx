"use client"

import { type ReactNode } from "react"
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
} from "@/components/icons"
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { StarRating } from "@/components/star-rating"
import { Item, ItemContent, ItemMedia, ItemTitle } from "@/components/ui/item"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { BrightBuildLogo } from "@/components/placeholder-logo/BrightBuildLogo"
import { cn } from "@/lib/utils"
import type { BidStatus } from "@/constants/enums/bid.enums"

/**
 * BidOverviewCard — single-bid summary card for the Bid Inbox feed.
 *
 * Mirrors Figma node 81:10621.
 *
 * Pure presentation component — no server calls, no internal state.
 * All action orchestration (optimistic update → server action → revert on error)
 * lives in BidInboxClient. This component fires typed callbacks only.
 *
 * Status drives three aspects of rendering:
 *   1. Checkbox visibility  — shown only for selectable (non-terminal) statuses
 *   2. Footer CTAs          — each status has a distinct set of primary/secondary actions
 *   3. Stale visual variant — re_solicited greys the card and strikes through info items
 */

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface BidCardInfoItem {
  icon: ReactNode
  label: string
}

// Will move to src/types/bid.types.ts once BidInboxClient is wired
export type BidCardAction =
  | { type: "review"; bidId: string }
  | { type: "short_list"; bidId: string }
  | { type: "dismiss"; bidId: string }
  | { type: "award"; bidId: string }

export interface BidOverviewCardProps {
  bidId: string
  companyName: string
  location: string
  /**
   * Count of line items with non-empty notes.
   * Derived: bid.lineItems.filter(i => !!i.notes?.trim()).length
   * Omit (or pass 0) when none — badge is hidden.
   */
  questionsPending?: number
  /** Omit when no rating data yet — StarRating section is hidden entirely. */
  rating?: number
  ratingMax?: number
  /** URL to logo image. Falls back to placeholder when absent. */
  logoSrc?: string
  /**
   * Six info items for the 3×2 grid.
   * Build from BidCardViewModel via toBidCardInfoItems() transformer.
   * DEFAULT_BID_INFO is a design-time placeholder only.
   */
  info?: BidCardInfoItem[]
  /** Domain status enum — drives conditional footer CTAs and stale visual treatment */
  status: BidStatus
  /** Human-readable label, e.g. "New", "In Progress", "Shortlisted" */
  statusLabel: string
  /** Pre-formatted relative time, e.g. "Submitted 2 days ago" */
  submittedLabel: string
  /** Controlled — parent owns selectedIds state via onSelect */
  selected?: boolean
  /** Disables all interactive elements while a server action is in flight */
  isPending?: boolean
  className?: string
  onAction?: (action: BidCardAction) => void
  onSelect?: (checked: boolean) => void
}

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

const STATUSES_WITH_CHECKBOX = new Set<BidStatus>(["submitted", "under_review", "short_listed"])
const STATUSES_WITH_OVERFLOW = new Set<BidStatus>(["under_review", "re_solicited", "short_listed"])

const INFO_ICON_CLASS = "h-[18px] w-[18px] shrink-0 text-accent"

/** Design-time placeholder only — always pass real data in production */
export const DEFAULT_BID_INFO: BidCardInfoItem[] = [
  { icon: <BanknoteIcon className={INFO_ICON_CLASS} />, label: "$78,400 · Mid-range" },
  { icon: <TargetIcon className={INFO_ICON_CLASS} />, label: "Full scope priced" },
  { icon: <ShieldCheckIcon className={INFO_ICON_CLASS} />, label: "Licensed & insured" },
  { icon: <CalendarDaysIcon className={INFO_ICON_CLASS} />, label: "10–12 weeks" },
  { icon: <AwardIcon className={INFO_ICON_CLASS} />, label: "15 yrs experience" },
  { icon: <UsersIcon className={INFO_ICON_CLASS} />, label: "3 kitchen refs" },
]

// ---------------------------------------------------------------------------
// Internal sub-components
// ---------------------------------------------------------------------------

function FooterActions({
  bidId,
  status,
  isPending,
  onAction,
}: Pick<BidOverviewCardProps, "bidId" | "status" | "isPending" | "onAction">) {
  const fire = (type: BidCardAction["type"]) => onAction?.({ type, bidId })

  const viewBid = (
    <Button variant="default" size="sm" disabled={isPending} onClick={() => fire("review")}>
      View Bid
      <ArrowRightIcon className="h-4 w-4" strokeWidth={2.5} />
    </Button>
  )

  switch (status) {
    case "submitted":
      return viewBid

    case "under_review":
      return (
        <>
          <Button
            variant="outline"
            size="sm"
            disabled={isPending}
            onClick={() => fire("short_list")}
          >
            Shortlist
            <BookmarkIcon className="h-4 w-4" />
          </Button>
          {viewBid}
        </>
      )

    case "short_listed":
      return (
        <>
          {viewBid}
          <Button variant="default" size="sm" disabled={isPending} onClick={() => fire("award")}>
            Award
            <AwardIcon className="h-4 w-4" />
          </Button>
        </>
      )

    // re_solicited, dismissed, retracted, awarded, rejected — no footer CTAs
    default:
      return null
  }
}

function OverflowMenu({
  bidId,
  status,
  isPending,
  onAction,
}: Pick<BidOverviewCardProps, "bidId" | "status" | "isPending" | "onAction">) {
  if (!STATUSES_WITH_OVERFLOW.has(status)) return null

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" disabled={isPending} aria-label="More options">
          <MoreHorizontalIcon className="h-5 w-5" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onClick={() => onAction?.({ type: "dismiss", bidId })}>
          Archive
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

// ---------------------------------------------------------------------------
// Main component
// ---------------------------------------------------------------------------

export function BidOverviewCard({
  bidId,
  companyName,
  location,
  questionsPending,
  rating,
  ratingMax = 5,
  logoSrc,
  info = DEFAULT_BID_INFO,
  status,
  statusLabel,
  submittedLabel,
  selected = false,
  isPending = false,
  className,
  onAction,
  onSelect,
}: BidOverviewCardProps) {
  const isStale = status === "re_solicited" || status === "dismissed" || status === "retracted" || status === "rejected"
  const hasCheckbox = STATUSES_WITH_CHECKBOX.has(status)

  return (
    <Card className={cn(isStale && "opacity-60", "w-[1184px] flex-col", className)}>
      <CardHeader className="flex-row items-center gap-4 py-5">
        {hasCheckbox ? (
          <Checkbox
            checked={selected}
            disabled={isPending}
            aria-label={`Select ${companyName}`}
            onCheckedChange={(checked) => onSelect?.(checked === true)}
          />
        ) : (
          <div className="h-4 w-4 shrink-0" />
        )}

        <h3 className="text-[28px] font-bold leading-none tracking-tight text-foreground">
          {companyName}
        </h3>

        <Item size="xs">
          <ItemMedia variant="default">
            <MapPinIcon className="h-5 w-5 text-accent" />
          </ItemMedia>
          <ItemTitle className="text-base font-medium text-accent">{location}</ItemTitle>
        </Item>

        <div className="ml-auto flex items-center gap-6">
          {questionsPending ? (
            <Badge variant="pending" className="gap-2 py-1 pl-1 pr-3 text-sm">
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-primary text-base font-bold text-primary-foreground">
                {questionsPending}
              </span>
              Questions pending
            </Badge>
          ) : null}

          {rating !== undefined && <StarRating value={rating} max={ratingMax} showValue />}

          <OverflowMenu bidId={bidId} status={status} isPending={isPending} onAction={onAction} />
        </div>
      </CardHeader>

      <CardContent className="flex items-center gap-10 pb-5">
        {logoSrc ? (
          <img
            src={logoSrc}
            alt={companyName}
            className="h-[88px] w-[144px] shrink-0 object-contain"
          />
        ) : (
          <BrightBuildLogo className="shrink-0" />
        )}
        <div className="grid flex-1 grid-cols-3 gap-x-12 gap-y-4 text-base font-medium text-foreground">
          {info.map((item) => (
            <Item
              key={item.label}
              className={cn(isStale && "line-through text-muted-foreground")}
              size="xs"
            >
              <ItemMedia variant="default">{item.icon}</ItemMedia>
              <ItemContent className="text-base font-medium">{item.label}</ItemContent>
            </Item>
          ))}
        </div>
      </CardContent>

      <CardFooter         className={cn(
          "gap-6 text-sm",
          status === "awarded" && "bg-pending",
          status === "dismissed" && "bg-foreground/50",
          status === "submitted" && "bg-green-200",
        )}>
        <Item size="xs">
          <ItemMedia variant="default">
            <InfoIcon className="h-4 w-4" />
          </ItemMedia>
          <ItemContent className="text-muted-foreground">
            <span className="font-medium">{statusLabel}</span>
          </ItemContent>
        </Item>

        <Item size="xs">
          <ItemMedia variant="default">
            <ClockIcon className="h-4 w-4" />
          </ItemMedia>
          <ItemContent className="text-accent">
            <span className="font-medium">{submittedLabel}</span>
          </ItemContent>
        </Item>

        <div className="ml-auto flex items-center gap-3">
          <FooterActions bidId={bidId} status={status} isPending={isPending} onAction={onAction} />
        </div>
      </CardFooter>
    </Card>
  )
}
