import type { Meta, StoryObj } from "@storybook/react";
import { ModalCard } from "./ModalCard";

const meta = {
  title: "Comparison Components/ModalCard",
  component: ModalCard,
  parameters: { layout: "padded", backgrounds: { default: "comparison-frame" } },
} satisfies Meta<typeof ModalCard>;
export default meta;
type Story = StoryObj<typeof meta>;

const LicenseIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#2563EB" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="11" r="2"/><line x1="14" y1="9" x2="19" y2="9"/><line x1="14" y1="13" x2="19" y2="13"/></svg>
);
const NotesIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#2563EB" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
);

export const License: Story = {
  args: {
    icon: <LicenseIcon />,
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
    icon: <NotesIcon />,
    title: "Contractor notes",
    body: "We maintain active GL and workers comp policies. Commercial auto can be arranged for larger projects if required by the owner.",
  },
};
