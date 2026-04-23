import { type ReactNode } from "react";
import { Card, CardContent, CardHeader } from "../ui/card";
import { SectionTitle } from "../section-title/SectionTitle";
import { cn } from "../../lib/cn";

/**
 * Comparison_Modal_Card — info card with a title, optional leading icon,
 * and either label-value rows or free-form content via `{children}`.
 *
 * Mirrors Figma node 9966:239228. 928 × 258 wraps two cards side by side
 * (License + Contractor notes), each ~440 wide.
 *
 * Per Phase 2 §4 ("composition over custom wrappers"), this is now a
 * thin composition on top of the shadcn Card primitive rather than a
 * bespoke wrapper. All styling flows from semantic tokens.
 */

export interface ModalCardRow {
  label: string;
  value: ReactNode;
}

export interface ModalCardProps {
  /** Optional leading icon rendered next to the title. */
  icon?: ReactNode;
  /** Card title — rendered via SectionTitle for consistency. */
  title: string;
  /** Optional structured label / value rows. */
  rows?: ModalCardRow[];
  /** Free-form content. Renders in place of (or in addition to) rows. */
  children?: ReactNode;
  className?: string;
}

export function ModalCard({ icon, title, rows, children, className }: ModalCardProps) {
  return (
    <Card className={cn("w-[440px] p-6", className)}>
      <CardHeader className="mb-5 p-0">
        <SectionTitle icon={icon}>{title}</SectionTitle>
      </CardHeader>
      <CardContent className="p-0">
        {rows ? (
          <dl className="grid grid-cols-[max-content_1fr] gap-x-8 gap-y-4 text-sm">
            {rows.map((row) => (
              <div key={row.label} className="contents">
                <dt className="font-semibold uppercase tracking-wider text-muted-foreground">
                  {row.label}:
                </dt>
                <dd className="text-foreground">{row.value}</dd>
              </div>
            ))}
          </dl>
        ) : null}
        {children ? (
          <div className="text-base leading-relaxed text-foreground/80">{children}</div>
        ) : null}
      </CardContent>
    </Card>
  );
}
