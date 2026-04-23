import type { Meta, StoryObj } from "@storybook/react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  DropdownMenuCheckboxItem,
  DropdownMenuShortcut,
} from "./dropdown-menu";
import { Button } from "./button";
import { useState } from "react";

const meta: Meta = {
  title: "Primitives/DropdownMenu",
  parameters: { backgrounds: { default: "white" } },
};
export default meta;

type Story = StoryObj;

export const Default: Story = {
  render: () => (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline">Open menu</Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuLabel>Actions</DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem>
          Shortlist
          <DropdownMenuShortcut>⌘S</DropdownMenuShortcut>
        </DropdownMenuItem>
        <DropdownMenuItem>
          View bid
          <DropdownMenuShortcut>⌘V</DropdownMenuShortcut>
        </DropdownMenuItem>
        <DropdownMenuItem>Contact contractor</DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem disabled>Archive</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  ),
};

export const WithCheckboxes: Story = {
  render: () => {
    const DemoCheckboxes = () => {
      const [showPrice, setShowPrice] = useState(true);
      const [showTimeline, setShowTimeline] = useState(true);
      const [showRefs, setShowRefs] = useState(false);
      return (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline">View options</Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuLabel>Show columns</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuCheckboxItem
              checked={showPrice}
              onCheckedChange={setShowPrice}
            >
              Price
            </DropdownMenuCheckboxItem>
            <DropdownMenuCheckboxItem
              checked={showTimeline}
              onCheckedChange={setShowTimeline}
            >
              Timeline
            </DropdownMenuCheckboxItem>
            <DropdownMenuCheckboxItem
              checked={showRefs}
              onCheckedChange={setShowRefs}
            >
              References
            </DropdownMenuCheckboxItem>
          </DropdownMenuContent>
        </DropdownMenu>
      );
    };
    return <DemoCheckboxes />;
  },
};
