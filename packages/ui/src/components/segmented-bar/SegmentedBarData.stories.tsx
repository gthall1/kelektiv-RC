import type { Meta, StoryObj } from "@storybook/react";
import { SegmentedBarData } from "./SegmentedBarData";

const meta = {
  title: "Comparison Components/SegmentedBarData",
  component: SegmentedBarData,
  parameters: { layout: "centered", backgrounds: { default: "comparison-frame" } },
  decorators: [
    (Story) => (
      <div style={{ background: "#444444", padding: 16 }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof SegmentedBarData>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    leftAmount: "$84,500 USD",
    rightAmount: "$91,200 USD",
    variant: "default",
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
  },
};
