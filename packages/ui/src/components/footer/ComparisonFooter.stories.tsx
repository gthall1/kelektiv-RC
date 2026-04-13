import type { Meta, StoryObj } from "@storybook/react";
import { ComparisonFooter, FooterPrimaryButton, FooterSecondaryButton } from "./ComparisonFooter";

const meta = {
  title: "Comparison Components/ComparisonFooter",
  component: ComparisonFooter,
  parameters: { layout: "fullscreen", backgrounds: { default: "comparison-frame" } },
} satisfies Meta<typeof ComparisonFooter>;
export default meta;
type Story = StoryObj<typeof meta>;

export const SelectionPrompt: Story = {
  args: {
    prompt: "Select up to 3 bids to compare",
    actions: <FooterPrimaryButton>Compare Bids</FooterPrimaryButton>,
  },
};

export const ViewSows: Story = {
  args: {
    leadingAction: <FooterSecondaryButton>Back to all bids</FooterSecondaryButton>,
    actions: (
      <>
        <FooterPrimaryButton>View Full SOW</FooterPrimaryButton>
        <FooterPrimaryButton>View Full SOW</FooterPrimaryButton>
        <FooterPrimaryButton>View Full SOW</FooterPrimaryButton>
      </>
    ),
  },
};

export const SelectContractors: Story = {
  args: {
    leadingAction: <FooterPrimaryButton>Select BrightBuild Renovations</FooterPrimaryButton>,
    actions: (
      <>
        <FooterSecondaryButton>Back to all bids</FooterSecondaryButton>
        <FooterPrimaryButton>Select Northline Remodeling</FooterPrimaryButton>
      </>
    ),
  },
};
