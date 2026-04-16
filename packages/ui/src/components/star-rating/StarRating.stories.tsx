import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";
import { StarRating } from "./StarRating";

const meta: Meta<typeof StarRating> = {
  title: "Shared/StarRating",
  component: StarRating,
  parameters: { backgrounds: { default: "white" } },
};
export default meta;

type Story = StoryObj<typeof StarRating>;

export const ReadOnly: Story = { args: { value: 4.5, showValue: true } };

export const ReadOnlyNoLabel: Story = { args: { value: 3 } };

export const Interactive: Story = {
  render: () => {
    const [value, setValue] = useState(0);
    return (
      <StarRating
        value={value}
        onChange={setValue}
        size="lg"
        label="Contractor rating"
      />
    );
  },
};

export const Sizes: Story = {
  render: () => (
    <div className="flex items-center gap-6">
      <StarRating value={4} size="sm" showValue />
      <StarRating value={4} size="md" showValue />
      <StarRating value={4} size="lg" showValue />
    </div>
  ),
};
