import { useId, useState } from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/select";
import { Label } from "../ui/label";
import { cn } from "../../lib/cn";

/**
 * CompareBids_PageFIlters — orange filter bar above the bids table.
 *
 * Mirrors Figma node 9790:13663.
 *   Frame:        1220 × 92, radius 8, padding 8 (spacing/2), space-between
 *   Background:   #F97316 (tailwind orange-500)
 *   Drop shadow:  0 4 12 0 rgba(0,0,0,0.25)
 *   Field:        200 wide column, gap 10 between label and control
 *   Field label:  white, semibold, 14px
 *   Field input:  shadcn Select trigger (white bg, 48 high, rounded-md)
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
  const id = useId();
  const [value, setValue] = useState(field.value);
  const options = field.options ?? [field.value];
  return (
    <div className="flex w-[200px] flex-col gap-2.5">
      <Label htmlFor={id} className="text-white">
        {field.label}
      </Label>
      <Select value={value} onValueChange={setValue}>
        <SelectTrigger id={id} aria-label={field.label}>
          <SelectValue placeholder={field.value} />
        </SelectTrigger>
        <SelectContent>
          {options.map((opt) => (
            <SelectItem key={opt} value={opt}>
              {opt}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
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
