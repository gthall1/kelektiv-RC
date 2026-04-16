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
    icon: <BanknoteIcon className="h-[18px] w-[18px] text-[#3B82F6]" />,
    children: "$78,400 · Mid-range",
  },
};

export const InfoRows: Story = {
  render: () => (
    <div className="flex flex-col gap-3 text-base font-medium text-[#171717]">
      <IconText icon={<BanknoteIcon className="h-[18px] w-[18px] text-[#3B82F6]" />}>
        $78,400 · Mid-range
      </IconText>
      <IconText icon={<ShieldCheckIcon className="h-[18px] w-[18px] text-[#3B82F6]" />}>
        Licensed & insured
      </IconText>
      <IconText icon={<CalendarDaysIcon className="h-[18px] w-[18px] text-[#3B82F6]" />}>
        10–12 weeks
      </IconText>
    </div>
  ),
};

export const InlineLocation: Story = {
  args: {
    icon: <MapPinIcon className="h-5 w-5" />,
    gap: "gap-1.5",
    className: "text-base font-medium text-[#3B82F6]",
    children: "San Francisco, CA",
  },
};
