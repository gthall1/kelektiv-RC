import type { Meta, StoryObj } from "@storybook/react";
import { IconText } from "./IconText";
import {
  BanknoteIcon,
  ShieldCheckIcon,
  MapPinIcon,
  CalendarDaysIcon,
} from "../icons/Icons";

const meta: Meta<typeof IconText> = {
  title: "Shared/IconText",
  component: IconText,
  parameters: { backgrounds: { default: "white" } },
};
export default meta;

type Story = StoryObj<typeof IconText>;

export const Default: Story = {
  args: {
    icon: <BanknoteIcon className="h-[18px] w-[18px] text-accent" />,
    children: "$78,400 · Mid-range",
  },
};

export const InfoRows: Story = {
  render: () => (
    <div className="flex flex-col gap-3 text-base font-medium text-foreground">
      <IconText icon={<BanknoteIcon className="h-[18px] w-[18px] text-accent" />}>
        $78,400 · Mid-range
      </IconText>
      <IconText icon={<ShieldCheckIcon className="h-[18px] w-[18px] text-accent" />}>
        Licensed & insured
      </IconText>
      <IconText icon={<CalendarDaysIcon className="h-[18px] w-[18px] text-accent" />}>
        10–12 weeks
      </IconText>
    </div>
  ),
};

export const InlineLocation: Story = {
  args: {
    icon: <MapPinIcon className="h-5 w-5" />,
    gap: "gap-1.5",
    className: "text-base font-medium text-accent",
    children: "San Francisco, CA",
  },
};
