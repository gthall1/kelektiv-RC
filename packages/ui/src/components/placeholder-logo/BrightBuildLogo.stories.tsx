import type { Meta, StoryObj } from "@storybook/react";
import { BrightBuildLogo } from "./BrightBuildLogo";

const meta: Meta<typeof BrightBuildLogo> = {
  title: "Shared/BrightBuildLogo (pending asset)",
  component: BrightBuildLogo,
  parameters: { backgrounds: { default: "white" } },
};
export default meta;

type Story = StoryObj<typeof BrightBuildLogo>;

export const Default: Story = {};

export const DoubleSize: Story = { args: { width: 288, height: 176 } };
