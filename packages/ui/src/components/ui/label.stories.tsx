import type { Meta, StoryObj } from "@storybook/react";
import { Label } from "./label";

const meta: Meta<typeof Label> = {
  title: "Primitives/Label",
  component: Label,
  parameters: { backgrounds: { default: "white" } },
};
export default meta;

type Story = StoryObj<typeof Label>;

export const Default: Story = { args: { children: "Detail level" } };
