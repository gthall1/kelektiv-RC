import type { Meta, StoryObj } from "@storybook/react";
import { BlockContainer } from "./BlockContainer";

const meta = {
  title: "Comparison Components/BlockContainer",
  component: BlockContainer,
  parameters: { layout: "padded", backgrounds: { default: "comparison-frame" } },
} satisfies Meta<typeof BlockContainer>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Expanded: Story = {
  args: { label: "Contractor", defaultExpanded: true, children: <div className="h-40" /> },
};
export const Collapsed: Story = {
  args: { label: "Contractor", defaultExpanded: false },
};
