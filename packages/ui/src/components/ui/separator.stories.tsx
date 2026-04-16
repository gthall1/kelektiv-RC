import type { Meta, StoryObj } from "@storybook/react";
import { Separator } from "./separator";

const meta: Meta<typeof Separator> = {
  title: "Primitives/Separator",
  component: Separator,
  parameters: { backgrounds: { default: "white" } },
};
export default meta;

type Story = StoryObj<typeof Separator>;

export const Horizontal: Story = {
  render: () => (
    <div className="w-[300px]">
      <p className="pb-3 text-sm text-[#374151]">Above</p>
      <Separator />
      <p className="pt-3 text-sm text-[#374151]">Below</p>
    </div>
  ),
};

export const Vertical: Story = {
  render: () => (
    <div className="flex h-16 items-center gap-4">
      <span className="text-sm text-[#374151]">Left</span>
      <Separator orientation="vertical" />
      <span className="text-sm text-[#374151]">Right</span>
    </div>
  ),
};
