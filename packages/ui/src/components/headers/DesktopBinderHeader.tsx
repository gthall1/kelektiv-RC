import { cn } from "../../lib/cn";

/**
 * Desktop_Binder-Header — secondary header showing the renovation project,
 * listing status, and time remaining.
 * Mirrors Figma node 9966:266707.
 */

export interface DesktopBinderHeaderProps {
  projectName?: string;
  listingStatus?: string;
  daysRemaining?: number;
  hoursRemaining?: number;
  className?: string;
}

export function DesktopBinderHeader({
  projectName = "My Renovation Project",
  listingStatus = "Active",
  daysRemaining = 25,
  hoursRemaining = 12,
  className,
}: DesktopBinderHeaderProps) {
  return (
    <div
      className={cn(
        "flex h-[60px] w-full items-center justify-between border-b border-[#D1D5DB] bg-white px-[104px]",
        className
      )}
    >
      <h2 className="text-lg font-semibold text-[#2563EB]">{projectName}</h2>
      <div className="flex items-center gap-8 text-sm text-[#6B7280]">
        <div className="flex items-center gap-2">
          <span>Listing Status:</span>
          <span className="font-semibold text-[#2563EB]">{listingStatus}</span>
        </div>
        <div className="flex items-center gap-2">
          <span>Time remaining:</span>
          <span className="font-semibold text-[#2563EB]">{daysRemaining} Days</span>
          <span className="font-semibold text-[#2563EB]">{hoursRemaining} Hours</span>
        </div>
      </div>
    </div>
  );
}
