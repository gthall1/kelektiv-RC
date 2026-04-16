import { type ReactNode } from "react";
import { SectionTitle } from "../section-title/SectionTitle";
import { cn } from "../../lib/cn";

/**
 * Comparison_Modal_Card — info card with an icon, title, and either
 * a list of label-value rows or free-form text.
 *
 * Mirrors Figma node 9966:239228. 928 × 258 wraps two cards side by side
 * (License + Contractor notes), each ~440 wide.
 *
 * Title is rendered via the shared SectionTitle primitive so the blue
 * bold heading style has a single source of truth. Row labels are uppercase
 * gray-500. Card has soft shadow and gray-200 border.
 */

export interface ModalCardRow {
  label: string;
  value: ReactNode;
}

export interface ModalCardProps {
  icon?: ReactNode;
  title: string;
  rows?: ModalCardRow[];
  body?: ReactNode;
  className?: string;
}

export function ModalCard({ icon, title, rows, body, className }: ModalCardProps) {
  return (
    <section
      className={cn(
        "w-[440px] rounded-md border border-[#E5E7EB] bg-white p-6 shadow-sm",
        className
      )}
    >
      <header className="mb-5">
        <SectionTitle icon={icon}>{title}</SectionTitle>
      </header>
      {rows ? (
        <dl className="grid grid-cols-[max-content_1fr] gap-x-8 gap-y-4 text-sm">
          {rows.map((row) => (
            <div key={row.label} className="contents">
              <dt className="font-semibold uppercase tracking-wider text-[#6B7280]">
                {row.label}:
              </dt>
              <dd className="text-[#171717]">{row.value}</dd>
            </div>
          ))}
        </dl>
      ) : null}
      {body ? (
        <div className="text-base leading-relaxed text-[#374151]">{body}</div>
      ) : null}
    </section>
  );
}
