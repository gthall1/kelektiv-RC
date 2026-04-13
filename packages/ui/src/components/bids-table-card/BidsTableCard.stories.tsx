import type { Meta, StoryObj } from "@storybook/react";
import { BidsTableCard } from "./BidsTableCard";

const meta = {
  title: "Comparison Components/BidsTableCard",
  component: BidsTableCard,
  parameters: { layout: "padded", backgrounds: { default: "comparison-frame" } },
} satisfies Meta<typeof BidsTableCard>;

export default meta;
type Story = StoryObj<typeof meta>;

function Icon({ d, color = "#2563EB" }: { d: string; color?: string }) {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={d} />
    </svg>
  );
}

export const Default: Story = {
  args: {
    companyName: "Company",
    location: "Seattle, WA",
    questionsPending: 2,
    rating: 4.1,
    status: "In progress",
    submittedLabel: "Submitted 2 days ago",
    info: [
      { icon: <Icon d="M9 4h6l1.5 3H7.5z" />, label: "$78,400 · Mid-range" },
      { icon: <Icon d="M3 12h18" />, label: "Full scope priced" },
      { icon: <Icon d="M3 5h18v14H3z" />, label: "Licensed & insured" },
      { icon: <Icon d="M12 6v6l4 2" />, label: "10–12 weeks" },
      { icon: <Icon d="M12 2l3 7h7l-5.5 4 2 7-6.5-4-6.5 4 2-7L2 9h7z" />, label: "15 yrs experience" },
      { icon: <Icon d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />, label: "3 kitchen refs" },
    ],
  },
};
