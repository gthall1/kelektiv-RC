import type { Meta, StoryObj } from "@storybook/react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./select";
import { Label } from "./label";

const meta: Meta = {
  title: "Primitives/Select",
  parameters: { backgrounds: { default: "comparison-frame" } },
};
export default meta;

type Story = StoryObj;

export const Default: Story = {
  render: () => (
    <div className="flex w-[200px] flex-col gap-2.5">
      <Label className="text-white">Detail level</Label>
      <Select defaultValue="in-depth">
        <SelectTrigger>
          <SelectValue placeholder="Pick one" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="in-depth">In-depth</SelectItem>
          <SelectItem value="summary">Summary</SelectItem>
          <SelectItem value="minimal">Minimal</SelectItem>
        </SelectContent>
      </Select>
    </div>
  ),
};
