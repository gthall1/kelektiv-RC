import type { Meta, StoryObj } from "@storybook/react";
import { DesktopHeader } from "./DesktopHeader";
import { DesktopBinderHeader } from "./DesktopBinderHeader";

const meta = {
  title: "Comparison Components/Headers",
  parameters: { layout: "fullscreen", backgrounds: { default: "comparison-frame" } },
} satisfies Meta;
export default meta;

export const DesktopHeaderStory: StoryObj = {
  name: "DesktopHeader",
  render: () => <DesktopHeader />,
};
export const BinderHeaderStory: StoryObj = {
  name: "DesktopBinderHeader",
  render: () => <DesktopBinderHeader />,
};
