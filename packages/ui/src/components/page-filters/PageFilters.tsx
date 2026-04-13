import { useState } from "react";
import { ChevronDownIcon } from "../icons/Icons";
import { cn } from "../../lib/cn";

/**
 * CompareBids_PageFIlters — orange filter bar above the bids table.
 *
 * Mirrors Figma node 9790:13663.
 *   Frame:        1220 × 92, radius 8, padding 8 (spacing/2), space-between
 *   Background:   #F97316 (tailwind orange-500)
 *   Drop shadow:  0 4 12 0 rgba(0,0,0,0.25)
 *   Field:        164 × 60 vertical, gap spacing/2 (8)
 *   Field label:  "Detail level" (white, semibold, 12px)
 *   Field input:  white bg, 36-40 high, rounded-md, gray border
 */

export interface PageFilterField {
  label: string;
  value: string;
  options?: string[];
}

export interface PageFiltersProps {
  fields?: PageFilterField[];
  className?: string;
}

const DEFAULT_FIELDS: PageFilterField[] = [
  {
    label: "Detail level",
    value: "In-depth",
    options: ["In-depth", "Summary", "Minimal"],
  },
  {
    label: "Sections",
    value: "All",
    options: ["All", "Pricing only", "Schedule only", "Reviews only"],
  },
  {
    label: "Comparison focus",
    value: "Start with money",
    options: ["Start with money", "Start with quality", "Start with speed"],
  },
  {
    label: "Phase detail",
    value: "None",
    options: ["None", "Per phase", "Detailed"],
  },
  {
    label: "Sort by",
    value: "Recommended",
    options: ["Recommended", "Lowest price", "Highest rating", "Fastest"],
  },
];

function FilterSelect({ field }: { field: PageFilterField }) {
  const [value, setValue] = useState(field.value);
  return (
    <div className="flex w-[200px] flex-col gap-2.5">
      <label className="text-sm font-medium leading-none text-white">
        {field.label}
      </label>
      <div className="relative">
        <select
          value={value}
          onChange={(e) => setValue(e.target.value)}
          className="h-12 w-full appearance-none rounded-md border-0 bg-white pl-4 pr-10 text-base font-medium text-[#171717] shadow-sm outline-none transition focus:ring-2 focus:ring-white"
        >
          {(field.options ?? [field.value]).map((opt) => (
            <option key={opt} value={opt}>
              {opt}
            </option>
          ))}
        </select>
        <ChevronDownIcon
          className="pointer-events-none absolute right-3 top-1/2 h-5 w-5 -translate-y-1/2 text-[#6B7280]"
          strokeWidth={2.25}
        />
      </div>
    </div>
  );
}

export function PageFilters({ fields = DEFAULT_FIELDS, className }: PageFiltersProps) {
  return (
    <div
      className={cn(
        "flex w-[1220px] items-center justify-between rounded-md bg-[#F97316] px-6 py-5",
        className
      )}
      style={{ boxShadow: "0 4px 12px 0 rgba(0,0,0,0.25)" }}
    >
      {fields.map((f) => (
        <FilterSelect key={f.label} field={f} />
      ))}
    </div>
  );
}
