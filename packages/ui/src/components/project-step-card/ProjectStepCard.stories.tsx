import type { Meta, StoryObj } from "@storybook/react";
import { ProjectStepCard } from "./ProjectStepCard";
import { SimilarProjectIcon, FlooringArrowIcon } from "../icons/Icons";

const meta: Meta<typeof ProjectStepCard> = {
  title: "Domain/ProjectStepCard",
  component: ProjectStepCard,
  parameters: {
    layout: "centered",
  },
  tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<typeof ProjectStepCard>;

export const NotStarted: Story = {
  args: {
    stepNumber: "02.",
    status: "not-started",
    icon: <SimilarProjectIcon size={64} />,
    title: "Project profile",
    description:
      "Defines what you want done plus materials and design references.",
    progress: 0,
    ctaLabel: "Start Project Profile",
    ctaIcon: <FlooringArrowIcon size={16} />,
  },
};

export const InProgress: Story = {
  args: {
    stepNumber: "02.",
    status: "in-progress",
    icon: <SimilarProjectIcon size={64} />,
    title: "Project profile",
    description:
      "Defines what you want done plus materials and design references.",
    progress: 45,
    ctaLabel: "Continue Project Profile",
    ctaIcon: <FlooringArrowIcon size={16} />,
  },
};

export const Complete: Story = {
  args: {
    stepNumber: "02.",
    status: "complete",
    icon: <SimilarProjectIcon size={64} />,
    title: "Project profile",
    description:
      "Defines what you want done plus materials and design references.",
    progress: 100,
  },
};

export const NoCta: Story = {
  name: "No CTA (locked step)",
  args: {
    stepNumber: "03.",
    status: "not-started",
    icon: <SimilarProjectIcon size={64} />,
    title: "Invite contractors",
    description: "Share your project profile with vetted local contractors.",
    progress: 0,
  },
};
