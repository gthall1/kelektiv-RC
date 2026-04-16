import { useState, type ReactNode } from "react";
import { ChevronDownIcon, ChevronUpIcon } from "../icons/Icons";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "../ui/collapsible";
import { SectionTitle } from "../section-title/SectionTitle";
import { StarRating } from "../star-rating/StarRating";
import { cn } from "../../lib/cn";

/**
 * CompareBids_BlockContainer — collapsible white card with a header and body slot.
 * Mirrors Figma node 9351:13805. 1252 wide, radius 5, padding ~24, blue header label.
 *
 * Built on @radix-ui/react-collapsible via the shadcn primitive at
 * packages/ui/src/components/ui/collapsible.tsx and the shared SectionTitle
 * in packages/ui/src/components/section-title/.
 */
export interface BlockContainerProps {
  label: string;
  defaultExpanded?: boolean;
  children?: ReactNode;
  className?: string;
}

export function BlockContainer({
  label,
  defaultExpanded = true,
  children,
  className,
}: BlockContainerProps) {
  const [open, setOpen] = useState(defaultExpanded);
  const Chevron = open ? ChevronUpIcon : ChevronDownIcon;
  return (
    <Collapsible
      open={open}
      onOpenChange={setOpen}
      className={cn(
        "w-[1252px] overflow-hidden rounded-md border border-[#E5E7EB] bg-white shadow-sm",
        className
      )}
      asChild
    >
      <section>
        <CollapsibleTrigger
          className="flex w-full items-center justify-between px-6 py-5 text-left transition hover:bg-[#F9FAFB]"
          aria-label={`Toggle ${label}`}
        >
          <SectionTitle as="span">{label}</SectionTitle>
          <Chevron className="h-5 w-5 text-[#3B82F6]" strokeWidth={2.5} />
        </CollapsibleTrigger>
        <CollapsibleContent className="border-t border-[#E5E7EB] px-6 py-6">
          {children}
        </CollapsibleContent>
      </section>
    </Collapsible>
  );
}

/* ============================================================
 * RateAndNotes — typical body slot used inside BlockContainer
 * for the "Contractor" rating layout shown in the Figma frame.
 * Built on the shared StarRating component.
 * ============================================================ */

export interface RateAndNotesProps {
  /** Number of contractors (columns). Defaults to 2. */
  columns?: number;
  className?: string;
}

function RateColumn() {
  const [rating, setRating] = useState(0);
  const [notes, setNotes] = useState("");
  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <span className="text-sm font-semibold uppercase tracking-wider text-[#6B7280]">
          Rate
        </span>
        <StarRating
          value={rating}
          onChange={setRating}
          size="lg"
          label="Contractor rating"
        />
      </div>
      <textarea
        value={notes}
        onChange={(e) => setNotes(e.target.value)}
        placeholder="Notes"
        className="h-24 w-full resize-none rounded-md border border-[#D1D5DB] bg-white p-3 text-sm text-[#374151] outline-none transition placeholder:text-[#9CA3AF] focus:border-[#3B82F6] focus:ring-2 focus:ring-[#3B82F6]/20"
      />
    </div>
  );
}

export function RateAndNotes({ columns = 2, className }: RateAndNotesProps) {
  return (
    <div
      className={cn("grid gap-12", className)}
      style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}
    >
      {Array.from({ length: columns }, (_, i) => (
        <RateColumn key={i} />
      ))}
    </div>
  );
}
