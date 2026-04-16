import type { Meta, StoryObj } from "@storybook/react";
import { SectionTitle } from "./SectionTitle";
import { IdCardIcon, StickyNoteIcon } from "../icons/Icons";

const meta: Meta<typeof SectionTitle> = {
  title: "Shared/SectionTitle",
  component: SectionTitle,
  parameters: { backgrounds: { default: "white" } },
};
export default meta;

type Story = StoryObj<typeof SectionTitle>;

export const Default: Story = { args: { children: "Pricing" } };

export const WithIcon: Story = {
  args: {
    icon: <IdCardIcon className="h-5 w-5 text-[#3B82F6]" />,
    children: "License & Insurance",
  },
};

export const Large: Story = {
  args: {
    size: "lg",
    icon: <StickyNoteIcon className="h-6 w-6 text-[#3B82F6]" />,
    children: "Contractor Notes",
  },
};

export const AsSpanInHeader: Story = {
  args: { as: "span", children: "Pricing" },
};
