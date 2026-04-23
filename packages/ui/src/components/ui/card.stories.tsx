import type { Meta, StoryObj } from "@storybook/react";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "./card";
import { Button } from "./button";

const meta: Meta = {
  title: "Primitives/Card",
  parameters: { backgrounds: { default: "comparison-frame" } },
};
export default meta;

type Story = StoryObj;

export const Default: Story = {
  render: () => (
    <Card className="w-[320px]">
      <CardHeader>
        <CardTitle>BrightBuild Renovations</CardTitle>
        <CardDescription>San Francisco, CA</CardDescription>
      </CardHeader>
      <CardContent>
        <p className="text-sm text-foreground">
          Full-scope kitchen renovation bid. 10-12 week timeline.
        </p>
      </CardContent>
      <CardFooter>
        <Button size="sm" className="ml-auto">
          View Bid
        </Button>
      </CardFooter>
    </Card>
  ),
};
