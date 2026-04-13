import type { Meta, StoryObj } from "@storybook/react";
import { Chart } from "./Chart";

const meta = {
  title: "Comparison Components/Chart",
  component: Chart,
  parameters: { layout: "centered", backgrounds: { default: "white" } },
} satisfies Meta<typeof Chart>;

export default meta;
type Story = StoryObj<typeof meta>;

export const TwoContractors: Story = {
  args: {
    axes: ["Communication", "Autonomy", "Criteria #3", "Criteria #4", "Criteria #5", "Criteria #6"],
    series: [
      { values: [0.75, 0.85, 0.6, 0.7, 0.55, 0.65] },
      { values: [0.55, 0.6, 0.5, 0.95, 0.85, 0.45] },
    ],
  },
};
