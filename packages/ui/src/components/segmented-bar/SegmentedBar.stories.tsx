import type { Meta, StoryObj } from "@storybook/react";
import { SegmentedBar } from "./SegmentedBar";

const meta = {
  title: "Comparison Components/SegmentedBar",
  component: SegmentedBar,
  parameters: {
    layout: "centered",
    backgrounds: { default: "comparison-frame" },
  },
  decorators: [
    (Story) => (
      <div style={{ width: 500, padding: 16, background: "#444444" }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof SegmentedBar>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Default variant — flat colored bands. Mirrors Figma node 9135:46771. */
export const Default: Story = {
  args: {
    variant: "default",
    min: -100000,
    max: 100000,
    negativeFrom: -75000,
    positiveTo: 75000,
    ticks: [
      { value: -100000, label: "100k" },
      { value: -50000, label: "50k" },
      { value: 0, label: "0" },
      { value: 50000, label: "50k" },
      { value: 100000, label: "100k" },
    ],
  },
};

/** Phase variant — colored bands divided by vertical tick marks. Mirrors Figma node 9138:67928. */
export const Phase: Story = {
  args: {
    variant: "phase",
    min: -12,
    max: 12,
    negativeFrom: -9,
    positiveTo: 9,
    phaseDivisions: 6,
    ticks: [
      { value: -12, label: "12" },
      { value: -6, label: "6" },
      { value: 0, label: "0" },
      { value: 6, label: "6" },
      { value: 12, label: "12" },
    ],
  },
};

/** Both variants stacked, mirroring the Figma variant set frame at 532x136. */
export const VariantSet: StoryObj = {
  parameters: {
    layout: "centered",
  },
  decorators: [
    (Story) => (
      <div style={{ background: "#444444", padding: 16, width: 532 }}>
        <Story />
      </div>
    ),
  ],
  render: () => (
    <div style={{ display: "flex", flexDirection: "column", gap: 32 }}>
      <SegmentedBar
        variant="default"
        min={-100000}
        max={100000}
        negativeFrom={-75000}
        positiveTo={75000}
        ticks={[
          { value: -100000, label: "100k" },
          { value: -50000, label: "50k" },
          { value: 0, label: "0" },
          { value: 50000, label: "50k" },
          { value: 100000, label: "100k" },
        ]}
      />
      <SegmentedBar
        variant="phase"
        min={-12}
        max={12}
        negativeFrom={-9}
        positiveTo={9}
        phaseDivisions={6}
        ticks={[
          { value: -12, label: "12" },
          { value: -6, label: "6" },
          { value: 0, label: "0" },
          { value: 6, label: "6" },
          { value: 12, label: "12" },
        ]}
      />
    </div>
  ),
};
