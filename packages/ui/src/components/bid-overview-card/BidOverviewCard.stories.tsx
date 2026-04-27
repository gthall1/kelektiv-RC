import type { Meta, StoryObj } from "@storybook/react"
import { fn } from "storybook/test"
import { useArgs } from "storybook/preview-api"
import {
  BidOverviewCard,
  DEFAULT_BID_INFO,
  type BidOverviewCardProps,
} from "@/components/bid-overview-card/bid-overview-card"
import {
  BanknoteIcon,
  TargetIcon,
  ShieldCheckIcon,
  CalendarDaysIcon,
  AwardIcon,
  UsersIcon,
} from "@/components/icons"

const INFO_ICON_CLASS = "h-[18px] w-[18px] shrink-0 text-accent stroke-[#2563EB]"

const baseArgs: Partial<BidOverviewCardProps> = {
  bidId: "bid-001",
  companyName: "BrightBuild Renovations",
  questionsPending: 33,
  location: "San Francisco, CA",
  rating: 4.1,
  ratingMax: 5,
  info: DEFAULT_BID_INFO,
  statusLabel: "In Progress",
  submittedLabel: "Submitted 2 days ago",
  onAction: fn(),
  onSelect: fn(),
}

const meta: Meta<typeof BidOverviewCard> = {
  title: "Design System/Organisms/Content/BidOverviewCard",
  component: BidOverviewCard,
  globals: {
    backgrounds: { value: "dark", grid: true },
  },
  tags: ["autodocs"],
  argTypes: {
    status: {
      control: "select",
      options: [
        "submitted",
        "under_review",
        "short_listed",
        "re_solicited",
        "dismissed",
        "awarded",
        "retracted",
      ],
    },
  },
  render: (args) => {
    const [{ selected }, updateArgs] = useArgs()
    return (
      <BidOverviewCard
        {...args}
        selected={selected ?? false}
        onSelect={(checked) => {
          args.onSelect?.(checked)
          updateArgs({ selected: checked })
        }}
      />
    )
  },
}

export default meta
type Story = StoryObj<typeof BidOverviewCard>

export const Submitted: Story = {
  args: {
    ...baseArgs,
    status: "submitted",
    statusLabel: "New",
  },
}

export const UnderReview: Story = {
  args: {
    ...baseArgs,
    status: "under_review",
    statusLabel: "Under Review",
    submittedLabel: "Submitted 5 days ago",
  },
}

export const ShortListed: Story = {
  args: {
    ...baseArgs,
    status: "short_listed",
    statusLabel: "Shortlisted",
    rating: 4.8,
    submittedLabel: "Submitted 1 week ago",
  },
}

export const ReSolicited: Story = {
  args: {
    ...baseArgs,
    status: "re_solicited",
    statusLabel: "Re-solicited",
    submittedLabel: "Originally submitted 2 weeks ago",
  },
}

export const Dismissed: Story = {
  args: {
    ...baseArgs,
    status: "dismissed",
    statusLabel: "Dismissed",
    submittedLabel: "Submitted 3 weeks ago",
  },
}

export const Awarded: Story = {
  args: {
    ...baseArgs,
    status: "awarded",
    statusLabel: "Awarded",
    rating: 4.9,
    submittedLabel: "Submitted 1 month ago",
  },
}

export const WithQuestionsPending: Story = {
  args: {
    ...baseArgs,
    status: "under_review",
    statusLabel: "Under Review",
    questionsPending: 3,
  },
}

export const NoRating: Story = {
  args: {
    ...baseArgs,
    status: "submitted",
    statusLabel: "New",
    rating: undefined,
  },
}

export const WithCustomLogo: Story = {
  args: {
    ...baseArgs,
    status: "under_review",
    statusLabel: "Under Review",
    companyName: "Premium Contractors Inc.",
    location: "Los Angeles, CA",
    logoSrc: "https://images.unsplash.com/photo-1560179707-f14e90ef3623?w=144&h=88&fit=crop&q=80",
  },
}

export const Selected: Story = {
  args: {
    ...baseArgs,
    status: "submitted",
    statusLabel: "New",
    selected: true,
  },
}

export const Pending: Story = {
  args: {
    ...baseArgs,
    status: "under_review",
    statusLabel: "Under Review",
    isPending: true,
  },
}

export const CustomInfo: Story = {
  args: {
    ...baseArgs,
    status: "submitted",
    statusLabel: "New",
    companyName: "Elite Home Services",
    location: "Austin, TX",
    rating: 3.2,
    info: [
      { icon: <BanknoteIcon className={INFO_ICON_CLASS} />, label: "$124,000 · Premium" },
      { icon: <TargetIcon className={INFO_ICON_CLASS} />, label: "Partial scope" },
      { icon: <ShieldCheckIcon className={INFO_ICON_CLASS} />, label: "Bonded & insured" },
      { icon: <CalendarDaysIcon className={INFO_ICON_CLASS} />, label: "14–16 weeks" },
      { icon: <AwardIcon className={INFO_ICON_CLASS} />, label: "8 yrs experience" },
      { icon: <UsersIcon className={INFO_ICON_CLASS} />, label: "5 bathroom refs" },
    ],
  },
}
