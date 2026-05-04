import type { Meta, StoryObj } from "@storybook/react";
import { Button } from "./button";

const meta: Meta<typeof Button> = {
  title: "Primitives/Button",
  component: Button,
  parameters: { backgrounds: { default: "white" } },
};
export default meta;

type Story = StoryObj<typeof Button>;

export const Default: Story = { args: { children: "View Bid" } };
export const Brand: Story = {
  args: { variant: "brand", children: "Approve Final Bid" },
};
export const Secondary: Story = {
  args: { variant: "secondary", children: "Back" },
};
export const Outline: Story = {
  args: { variant: "outline", children: "Shortlist" },
};
export const Ghost: Story = { args: { variant: "ghost", children: "Cancel" } };
export const Link: Story = { args: { variant: "link", children: "Learn more" } };
export const Destructive: Story = {
  args: { variant: "destructive", children: "Reject" },
};

export const Sizes: Story = {
  render: () => (
    <div className="flex items-center gap-3">
      <Button size="sm">Small</Button>
      <Button>Default</Button>
      <Button size="lg">Large</Button>
    </div>
  ),
};

export const Disabled: Story = {
  args: { disabled: true, children: "Disabled" },
};
