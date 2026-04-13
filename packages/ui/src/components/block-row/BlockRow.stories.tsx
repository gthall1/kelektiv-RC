import type { Meta, StoryObj } from "@storybook/react";
import { BlockRow2x, BlockRow3x } from "./BlockRow";

const meta = {
  title: "Comparison Components/BlockRow_by2x",
  component: BlockRow2x,
  parameters: { layout: "padded", backgrounds: { default: "comparison-frame" } },
} satisfies Meta<typeof BlockRow2x>;

export const Row3xWinners: StoryObj<typeof BlockRow3x> = {
  render: () => (
    <BlockRow3x
      label="Total bid amount"
      cells={[
        { value: "84,500 USD", badge: "Fastest" },
        { value: "78,200 USD", badge: "Fastest" },
        { value: "92,300 USD", badge: "Fastest" },
      ]}
    />
  ),
};
export const Row3xWarning: StoryObj<typeof BlockRow3x> = {
  render: () => (
    <BlockRow3x
      label="Remove existing cabinets"
      cells={[
        { value: "" },
        { value: "" },
        { value: "", variant: "warning" },
      ]}
    />
  ),
};

export default meta;
type Story = StoryObj<typeof meta>;

const sharedBar = {
  leftAmount: "$84,500 USD",
  rightAmount: "$91,200 USD",
  variant: "default" as const,
  min: -100000,
  max: 100000,
  negativeFrom: -75000,
  positiveTo: 75000,
  ticks: [
    { value: -100000, label: "100k" },
    { value: -50000, label: "50k" },
    { value: 0, label: "0" },
    { value: 50000, label: "50k" },
    { value: 100000, label: "100k" },
  ],
};

export const Default: Story = {
  args: { label: "Total bid amount", ...sharedBar },
};
export const Highlighted: Story = {
  args: { label: "Total bid amount", highlighted: true, ...sharedBar },
};
