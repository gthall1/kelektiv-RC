import type { Meta, StoryObj } from "@storybook/react";
import { ContractorHeader } from "./ContractorHeader";

const meta = {
  title: "Comparison Components/ContractorHeader",
  component: ContractorHeader,
  parameters: { layout: "centered", backgrounds: { default: "comparison-frame" } },
} satisfies Meta<typeof ContractorHeader>;

export default meta;
type Story = StoryObj<typeof meta>;

export const BrightBuild: Story = {
  args: {
    contractorName: "BrightBuild Renovations",
    submittedLabel: "Submitted 6 days ago",
    starred: false,
  },
};

/** All 10 data variants from the Figma file, stacked. */
export const AllVariants: StoryObj = {
  parameters: { layout: "padded" },
  render: () => {
    const items = [
      { name: "BrightBuild Renovations", submittedLabel: "Submitted 6 days ago", starred: true },
      { name: "Skyline Construction Co", submittedLabel: "Submitted 6 days ago" },
      { name: "Pinewood Builders", submittedLabel: "Submitted 5 days ago" },
      { name: "Apex Home Services", submittedLabel: "Submitted 5 days ago" },
      { name: "GreenLeaf Contractors", submittedLabel: "Submitted 4 days ago" },
      { name: "MetroCraft Builders", submittedLabel: "Submitted 4 days ago" },
      { name: "Northern Star Renovations", submittedLabel: "Submitted 3 days ago" },
      { name: "Coastline Build Co", submittedLabel: "Submitted 2 days ago" },
      { name: "IronOak Construction", submittedLabel: "Submitted 2 days ago" },
      { name: "Vertex Home Builders", submittedLabel: "Submitted 1 day ago" },
    ];
    return (
      <div style={{ background: "#444444", padding: 24, display: "grid", gridTemplateColumns: "repeat(5, max-content)", gap: 16 }}>
        {items.map((item) => (
          <ContractorHeader
            key={item.name}
            contractorName={item.name}
            submittedLabel={item.submittedLabel}
            starred={item.starred}
          />
        ))}
      </div>
    );
  },
};
