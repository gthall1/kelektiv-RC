import type { Meta, StoryObj } from "@storybook/react";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "./collapsible";
import { Button } from "./button";

const meta: Meta = {
  title: "Primitives/Collapsible",
  parameters: { backgrounds: { default: "white" } },
};
export default meta;

type Story = StoryObj;

export const Default: Story = {
  render: () => (
    <Collapsible defaultOpen className="w-[400px] rounded-md border border-[#E5E7EB] bg-white">
      <div className="flex items-center justify-between px-4 py-3">
        <span className="text-base font-semibold text-[#3B82F6]">Pricing</span>
        <CollapsibleTrigger asChild>
          <Button variant="ghost" size="sm">
            Toggle
          </Button>
        </CollapsibleTrigger>
      </div>
      <CollapsibleContent className="border-t border-[#E5E7EB] px-4 py-3 text-sm text-[#374151]">
        Collapsible body content. Replace with any block children.
      </CollapsibleContent>
    </Collapsible>
  ),
};
