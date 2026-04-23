import type { Meta, StoryObj } from "@storybook/react";
import { ModalCard } from "./ModalCard";
import { IdCardIcon, StickyNoteIcon } from "../icons/Icons";

const meta = {
  title: "Comparison Components/ModalCard",
  component: ModalCard,
  parameters: { layout: "padded", backgrounds: { default: "comparison-frame" } },
} satisfies Meta<typeof ModalCard>;
export default meta;
type Story = StoryObj<typeof meta>;

export const License: Story = {
  args: {
    icon: <IdCardIcon className="h-6 w-6 text-accent" />,
    title: "License",
    rows: [
      { label: "License type", value: "Specialty contractor" },
      { label: "License id", value: "SHC-571002" },
      { label: "Issuing state", value: "Washington" },
      { label: "Status", value: "Active, probation cleared 2023" },
      { label: "Expires", value: "06 12 2026" },
    ],
  },
};

export const Notes: Story = {
  args: {
    icon: <StickyNoteIcon className="h-6 w-6 text-accent" />,
    title: "Contractor notes",
    children:
      "We maintain active GL and workers comp policies. Commercial auto can be arranged for larger projects if required by the owner.",
  },
};
