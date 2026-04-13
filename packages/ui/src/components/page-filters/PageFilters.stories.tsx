import type { Meta, StoryObj } from "@storybook/react";
import { PageFilters } from "./PageFilters";

const meta = {
  title: "Comparison Components/PageFilters",
  component: PageFilters,
  parameters: { layout: "padded", backgrounds: { default: "comparison-frame" } },
} satisfies Meta<typeof PageFilters>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = { args: {} };
