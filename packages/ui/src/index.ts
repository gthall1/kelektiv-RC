export { cn } from "./lib/cn";
export * from "./components/icons/Icons";
export { ProjectStepCard } from "./components/project-step-card/ProjectStepCard";
export type {
  ProjectStepCardProps,
  ProjectStepStatus,
} from "./components/project-step-card/ProjectStepCard";

/* shadcn/ui primitive layer (§3c) */
export * from "./components/ui";

/* Shared reusable helpers (consumed by domain components) */
export { StarRating } from "./components/star-rating/StarRating";
export type { StarRatingProps } from "./components/star-rating/StarRating";
export { IconText } from "./components/icon-text/IconText";
export type { IconTextProps } from "./components/icon-text/IconText";
export { SectionTitle } from "./components/section-title/SectionTitle";
export type { SectionTitleProps } from "./components/section-title/SectionTitle";
export { BrightBuildLogo } from "./components/placeholder-logo/BrightBuildLogo";
export type { BrightBuildLogoProps } from "./components/placeholder-logo/BrightBuildLogo";

/* Domain components */
export { SegmentedBar } from "./components/segmented-bar/SegmentedBar";
export type {
  SegmentedBarProps,
  SegmentedBarVariant,
  SegmentedBarTick,
} from "./components/segmented-bar/SegmentedBar";
export { SegmentedBarData } from "./components/segmented-bar/SegmentedBarData";
export type { SegmentedBarDataProps } from "./components/segmented-bar/SegmentedBarData";
export { ContractorHeader } from "./components/contractor-header/ContractorHeader";
export type { ContractorHeaderProps } from "./components/contractor-header/ContractorHeader";
export { BlockContainer, RateAndNotes } from "./components/block-container/BlockContainer";
export type {
  BlockContainerProps,
  RateAndNotesProps,
} from "./components/block-container/BlockContainer";
export { BlockRow2x, BlockRow3x } from "./components/block-row/BlockRow";
export type {
  BlockRow2xProps,
  BlockRow3xProps,
  BlockRow3xCell,
} from "./components/block-row/BlockRow";
export { Chart } from "./components/chart/Chart";
export type { ChartProps, RadarSeries } from "./components/chart/Chart";
export { BidsTableCard } from "./components/bids-table-card/BidsTableCard";
export type {
  BidsTableCardProps,
  BidsTableCardInfoItem,
} from "./components/bids-table-card/BidsTableCard";
export { PageFilters } from "./components/page-filters/PageFilters";
export type { PageFiltersProps, PageFilterField } from "./components/page-filters/PageFilters";
export { ModalCard } from "./components/modal-card/ModalCard";
export type { ModalCardProps, ModalCardRow } from "./components/modal-card/ModalCard";
export { DesktopHeader } from "./components/headers/DesktopHeader";
export type { DesktopHeaderProps } from "./components/headers/DesktopHeader";
export { DesktopBinderHeader } from "./components/headers/DesktopBinderHeader";
export type { DesktopBinderHeaderProps } from "./components/headers/DesktopBinderHeader";
export {
  ComparisonFooter,
  FooterPrimaryButton,
  FooterSecondaryButton,
} from "./components/footer/ComparisonFooter";
export type { ComparisonFooterProps } from "./components/footer/ComparisonFooter";
