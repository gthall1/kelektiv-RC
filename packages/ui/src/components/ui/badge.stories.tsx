import type { Meta, StoryObj } from "@storybook/react";
import { Badge } from "./badge";

const meta: Meta<typeof Badge> = {
  title: "Primitives/Badge",
  component: Badge,
  parameters: { backgrounds: { default: "white" } },
};
export default meta;

type Story = StoryObj<typeof Badge>;

export const Default: Story = { args: { children: "Default" } };
export const Success: Story = { args: { variant: "success", children: "Fastest" } };
export const Warning: Story = { args: { variant: "warning", children: "Notes pending" } };
export const Danger: Story = { args: { variant: "danger", children: "Rejected" } };
export const Info: Story = { args: { variant: "info", children: "In review" } };
export const Pending: Story = {
  args: { variant: "pending", children: "Questions/notes pending" },
};
