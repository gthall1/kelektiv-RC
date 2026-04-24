"use client";

import * as React from "react";
import { cn } from "../../lib/cn";
import { Button } from "../ui/button";
import { Progress } from "../ui/progress";

export type ProjectStepStatus = "not-started" | "in-progress" | "complete";

export interface ProjectStepCardProps {
  /** Step number rendered as the large display numeral, e.g. "02." */
  stepNumber: string;
  /** Status badge label */
  status?: ProjectStepStatus;
  /** Icon rendered next to the title (64×64 Figma RC Custom Icon) */
  icon: React.ReactNode;
  title: string;
  description: string;
  /** 0–100 */
  progress?: number;
  /** Label shown next to the progress bar, e.g. "0%" */
  progressLabel?: string;
  /** CTA button label */
  ctaLabel?: string;
  /** Icon rendered inside the CTA button */
  ctaIcon?: React.ReactNode;
  onCtaClick?: () => void;
  className?: string;
}

const STATUS_LABELS: Record<ProjectStepStatus, string> = {
  "not-started": "Not started",
  "in-progress": "In progress",
  complete: "Complete",
};

export function ProjectStepCard({
  stepNumber,
  status = "not-started",
  icon,
  title,
  description,
  progress = 0,
  progressLabel,
  ctaLabel,
  ctaIcon,
  onCtaClick,
  className,
}: ProjectStepCardProps) {
  const label = progressLabel ?? `${progress}%`;

  return (
    <div
      className={cn(
        "flex flex-col overflow-hidden rounded-2xl shadow-[0px_4px_4px_0px_rgba(0,0,0,0.15)] w-[340px]",
        className
      )}
    >
      {/* ── Main content panel ── */}
      <div className="relative flex flex-col gap-6 bg-background border-b border-r border-input pb-8 pt-32 px-6">
        {/* Large step numeral */}
        <p
          className="absolute top-0 left-6 text-[96px] font-bold leading-[1.2] text-primary whitespace-nowrap"
          style={{ fontFamily: "var(--font-display)" }}
          aria-hidden="true"
        >
          {stepNumber}
        </p>

        {/* Status badge */}
        <div className="absolute top-6 right-6 flex items-center justify-center border border-foreground rounded-2xl px-4 py-2">
          <span className="text-base font-bold leading-6 text-foreground whitespace-nowrap">
            {STATUS_LABELS[status]}
          </span>
        </div>

        {/* Icon + title/description */}
        <div className="flex gap-6 items-start w-full">
          <div className="shrink-0 size-16 text-primary">{icon}</div>
          <div className="flex flex-col gap-3 min-w-0 flex-1">
            <p className="text-xl font-bold leading-7 text-foreground whitespace-nowrap">
              {title}
            </p>
            <p className="text-base leading-6 text-foreground">
              {description}
            </p>
          </div>
        </div>

        {/* Progress bar + percentage */}
        <div className="flex items-center gap-2 w-full h-[39px]">
          <Progress value={progress} className="flex-1 h-1" />
          <div className="flex items-center justify-center w-[60px] h-full">
            <span className="text-2xl font-bold leading-none text-foreground whitespace-nowrap">
              {label}
            </span>
          </div>
        </div>
      </div>

      {/* ── CTA panel ── */}
      {ctaLabel && (
        <div className="bg-background border-b border-r border-input px-6 py-8">
          <Button
            variant="primary"
            size="xlg"
            className="w-full rounded-lg gap-2"
            onClick={onCtaClick}
          >
            {ctaLabel}
            {ctaIcon}
          </Button>
        </div>
      )}
    </div>
  );
}
