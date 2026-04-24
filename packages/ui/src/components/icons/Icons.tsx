/**
 * @kds/ui — Inline icon components.
 *
 * IMPORTANT — THESE ARE PLACEHOLDERS.
 *
 * Per the project FIGMA_TO_REACT_SPEC.md the design system must use the
 * **exact** icons from the Figma file's RC Custom Icon Library, exported as
 * SVG and checked into the repo. Until the design team supplies that asset
 * bundle, this file ships hand-crafted approximations that visually mirror
 * the Figma glyphs as closely as possible.
 *
 * Each icon below carries a `data-pending-asset` attribute so a global
 * find-and-replace can identify it once the real assets land.
 *
 * Replacement procedure when assets arrive:
 *   1. Drop the SVG files into `packages/ui/src/components/icons/svg/`.
 *   2. Replace each component below with `import RawSvg from "./svg/<name>.svg?react"`.
 *   3. Remove the `data-pending-asset` attribute.
 *   4. Run the Verifier (Storybook + side-by-side Figma screenshot) on every
 *      chunk that consumes the icon to confirm pixel parity.
 */

import { type SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement> & { size?: number };

function Base({
  size = 24,
  strokeWidth = 2,
  children,
  ...rest
}: IconProps & { children: React.ReactNode }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth as number}
      strokeLinecap="round"
      strokeLinejoin="round"
      data-pending-asset="true"
      aria-hidden="true"
      {...rest}
    >
      {children}
    </svg>
  );
}

export function StarIcon({ filled, ...rest }: IconProps & { filled?: boolean }) {
  return (
    <Base {...rest} fill={filled ? "currentColor" : "none"} strokeWidth={1.75}>
      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
    </Base>
  );
}

export function MapPinIcon(p: IconProps) {
  return (
    <Base {...p}>
      <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
      <circle cx="12" cy="10" r="3" />
    </Base>
  );
}

export function MoreHorizontalIcon(p: IconProps) {
  return (
    <Base {...p}>
      <circle cx="5" cy="12" r="1.5" fill="currentColor" />
      <circle cx="12" cy="12" r="1.5" fill="currentColor" />
      <circle cx="19" cy="12" r="1.5" fill="currentColor" />
    </Base>
  );
}

export function BanknoteIcon(p: IconProps) {
  return (
    <Base {...p}>
      <rect x="2" y="6" width="20" height="12" rx="2" />
      <circle cx="12" cy="12" r="2" />
      <path d="M6 12h.01M18 12h.01" />
    </Base>
  );
}

export function TargetIcon(p: IconProps) {
  return (
    <Base {...p}>
      <circle cx="12" cy="12" r="10" />
      <circle cx="12" cy="12" r="6" />
      <circle cx="12" cy="12" r="2" />
    </Base>
  );
}

export function ShieldCheckIcon(p: IconProps) {
  return (
    <Base {...p}>
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
      <path d="m9 12 2 2 4-4" />
    </Base>
  );
}

export function CalendarDaysIcon(p: IconProps) {
  return (
    <Base {...p}>
      <rect x="3" y="4" width="18" height="18" rx="2" />
      <path d="M16 2v4M8 2v4M3 10h18" />
      <path d="M8 14h.01M12 14h.01M16 14h.01M8 18h.01M12 18h.01M16 18h.01" />
    </Base>
  );
}

export function AwardIcon(p: IconProps) {
  return (
    <Base {...p}>
      <circle cx="12" cy="8" r="6" />
      <path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11" />
    </Base>
  );
}

export function UsersIcon(p: IconProps) {
  return (
    <Base {...p}>
      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </Base>
  );
}

export function InfoIcon(p: IconProps) {
  return (
    <Base {...p}>
      <circle cx="12" cy="12" r="10" />
      <line x1="12" y1="16" x2="12" y2="12" />
      <line x1="12" y1="8" x2="12.01" y2="8" />
    </Base>
  );
}

export function ClockIcon(p: IconProps) {
  return (
    <Base {...p}>
      <circle cx="12" cy="12" r="10" />
      <polyline points="12 6 12 12 16 14" />
    </Base>
  );
}

export function BookmarkIcon(p: IconProps) {
  return (
    <Base {...p}>
      <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
    </Base>
  );
}

export function ArrowRightIcon(p: IconProps) {
  return (
    <Base {...p}>
      <line x1="5" y1="12" x2="19" y2="12" />
      <polyline points="12 5 19 12 12 19" />
    </Base>
  );
}

export function ChevronDownIcon(p: IconProps) {
  return (
    <Base {...p}>
      <polyline points="6 9 12 15 18 9" />
    </Base>
  );
}

export function ChevronUpIcon(p: IconProps) {
  return (
    <Base {...p}>
      <polyline points="18 15 12 9 6 15" />
    </Base>
  );
}

export function CheckIcon(p: IconProps) {
  return (
    <Base {...p}>
      <polyline points="20 6 9 17 4 12" />
    </Base>
  );
}

export function WalletIcon(p: IconProps) {
  return (
    <Base {...p}>
      <path d="M21 12V7H5a2 2 0 0 1 0-4h14v4" />
      <path d="M3 5v14a2 2 0 0 0 2 2h16v-5" />
      <path d="M18 12a2 2 0 0 0 0 4h4v-4z" />
    </Base>
  );
}

export function AlertTriangleIcon({ filled, ...rest }: IconProps & { filled?: boolean }) {
  return (
    <Base {...rest} fill={filled ? "currentColor" : "none"}>
      <path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
      <line x1="12" y1="9" x2="12" y2="13" />
      <line x1="12" y1="17" x2="12.01" y2="17" />
    </Base>
  );
}

export function IdCardIcon(p: IconProps) {
  return (
    <Base {...p}>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <circle cx="9" cy="11" r="2" />
      <line x1="14" y1="9" x2="19" y2="9" />
      <line x1="14" y1="13" x2="19" y2="13" />
    </Base>
  );
}

export function StickyNoteIcon(p: IconProps) {
  return (
    <Base {...p}>
      <path d="M15.5 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V8.5z" />
      <path d="M15 3v6h6" />
    </Base>
  );
}

/**
 * RC Custom Icon / Outline / similar-project
 * Source: Figma file 6vDIsV9wf2EUtelGJBnoWA, node 10585:14863
 * SVG exported via Figma REST API and stored at icons/svg/similar-project.svg
 * data-pending-asset: replace with vite-plugin-svgr import once asset bundle is supplied.
 */
export function SimilarProjectIcon({ size = 64, className, ...rest }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      data-pending-asset="true"
      aria-hidden="true"
      {...rest}
    >
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M53.5234 4.79625C54.2468 4.52288 55.0807 4.68739 55.6435 5.24937L58.747 8.35386L58.9638 8.61168C59.347 9.15291 59.436 9.85117 59.2031 10.4711L59.0576 10.7757L54.6797 18.2523L54.6767 18.2552C54.4142 18.6983 53.9935 19.0263 53.4922 19.1664L53.458 19.1791L53.4111 19.1927L49.8642 20.0521L39.6982 30.2211L46.2841 36.807C49.8208 36.2658 53.463 37.4267 56.0127 39.9759L56.5732 40.5775C59.2392 43.661 60.0477 47.8879 58.6718 51.7865C58.4431 52.4345 57.9001 52.9141 57.2314 53.0677L57.2343 53.0697C56.6418 53.2084 56.0293 53.064 55.5625 52.7025L55.372 52.5365L50.9765 48.138L50.9111 48.0961C50.8863 48.0862 50.8585 48.0805 50.8281 48.0804C50.7976 48.0804 50.7695 48.0864 50.7451 48.0961L50.6826 48.1351L48.1484 50.6693C48.1002 50.7178 48.083 50.7697 48.083 50.8148C48.083 50.8599 48.1001 50.9118 48.1484 50.9603L52.5498 55.3617L52.7187 55.5521C53.0787 56.0179 53.2206 56.627 53.0859 57.2162C52.9358 57.8828 52.4543 58.4314 51.8076 58.6615C50.7265 59.0451 49.6032 59.257 48.4873 59.3041L48.0107 59.3148C45.2318 59.3148 42.4971 58.2968 40.3955 56.3929L39.9843 56.0023C37.4446 53.4696 36.2775 49.8455 36.8066 46.3148L32.1377 41.6478L31.3281 41.888L30.3828 45.1009C30.3122 45.341 30.194 45.5662 30.041 45.763L29.8769 45.9505L19.2207 56.6087C17.7396 58.0871 15.7969 58.9475 13.7187 59.0492L13.3017 59.0599C11.2076 59.0599 9.226 58.2951 7.68454 56.8978L7.38278 56.6087C5.90431 55.1278 5.04406 53.1849 4.94235 51.1068L4.93161 50.6898C4.93161 48.4558 5.8026 46.3511 7.38278 44.7709L18.041 34.1146L18.2285 33.9505C18.4253 33.7975 18.6505 33.6794 18.8906 33.6087L22.1015 32.6615L22.3408 31.849L17.6953 27.2025C14.1334 27.7554 10.5609 26.6128 7.96579 24.0179C4.89309 20.9456 3.85631 16.3119 5.32223 12.2103C5.55449 11.5665 6.10038 11.082 6.77047 10.932C7.44352 10.7754 8.13949 10.9908 8.61911 11.4662L13.0127 15.8587C13.0583 15.9041 13.1103 15.9213 13.1562 15.9212C13.2021 15.9208 13.2543 15.9037 13.3017 15.8568L15.8359 13.3226L15.8847 13.2494C15.8953 13.2243 15.9003 13.2 15.9004 13.1771C15.9004 13.132 15.8842 13.0791 15.8359 13.0306L11.4502 8.64293C10.9654 8.15812 10.7645 7.45779 10.914 6.79136C11.0658 6.1285 11.5417 5.57437 12.1923 5.34312L12.9658 5.09605C16.8645 4.01093 21.1195 5.1062 24 7.98668C26.5436 10.5304 27.706 14.1568 27.1797 17.6849L33.7812 24.2865L43.9482 14.1195L44.8095 10.5726C44.938 10.0411 45.2789 9.59394 45.7422 9.31968L45.7451 9.31773L53.2216 4.9398L53.5234 4.79625ZM33.8593 36.0677L35.3984 37.6068C35.9009 38.1057 36.0958 38.8314 35.9267 39.5101C35.9102 39.5779 35.8905 39.6437 35.8672 39.7054L40.3984 44.2367C40.903 44.7376 41.0989 45.4685 40.9248 46.1507C40.2735 48.6639 41.0047 51.358 42.8252 53.1693L43.1123 53.4398C44.1449 54.3699 45.4149 54.9739 46.75 55.2054L45.331 53.7865C43.6953 52.1466 43.6932 49.4762 45.331 47.8382L47.8642 45.307L48.1767 45.0257C49.8059 43.7078 52.3156 43.8072 53.8154 45.307L55.2265 46.7181C54.9964 45.3901 54.4073 44.1306 53.4716 43.0853L53.1982 42.7962C51.3717 40.9725 48.6699 40.2443 46.1484 40.9086C45.5532 41.0614 44.9132 40.9338 44.4248 40.5619L44.2236 40.388L36.8798 33.0443L33.8593 36.0677ZM25.6377 34.8353C25.4429 35.4863 24.9318 35.9957 24.2832 36.1869L20.5127 37.2962L10.2187 47.5931C9.39307 48.4212 8.93764 49.5181 8.93747 50.6849C8.93757 51.8527 9.39129 52.9482 10.2187 53.7757C11.8633 55.4199 14.758 55.4179 16.4004 53.7757L26.6953 43.4789L27.8066 39.7103L27.8095 39.7084C28.0029 39.0616 28.5069 38.5467 29.1582 38.3539L29.539 38.2416L30.1894 38.0521L25.9423 33.8021L25.6377 34.8353ZM21.5283 39.6537C22.3135 39.0111 23.47 39.0587 24.2031 39.7914C24.9867 40.5727 24.9848 41.8377 24.2031 42.6195L14.6406 52.182C14.2495 52.5723 13.7359 52.7649 13.2265 52.765C12.7201 52.7645 12.2051 52.5718 11.8144 52.182C11.0307 51.4007 11.0327 50.1357 11.8144 49.3539L21.3769 39.7914L21.5283 39.6537ZM48.4951 12.3334L47.7031 15.6039C47.6171 15.9614 47.4349 16.289 47.1748 16.5492L31.2109 32.5101L31.4843 32.7806L47.25 17.015V17.0101L47.4482 16.8119C47.7059 16.5585 48.0308 16.3752 48.3877 16.2884L51.6562 15.4974L54.8252 10.0834L53.9062 9.16636L48.4951 12.3334ZM18.664 10.1976L18.9531 10.5179C20.2053 12.0583 20.206 14.2889 18.9531 15.8275L18.664 16.1459L16.1298 18.6791C14.4896 20.3184 11.8219 20.3192 10.1816 18.6791L8.7861 17.2836C9.0425 18.7378 9.7264 20.1125 10.7988 21.1849L11.1582 21.5209C12.8714 23.0229 15.1327 23.635 17.372 23.1976L17.8515 23.0853C18.5331 22.9122 19.2652 23.1094 19.7675 23.6117L24.289 28.1322C24.347 28.11 24.4073 28.0891 24.4707 28.0726C25.1671 27.8909 25.8904 28.1047 26.3847 28.599L27.9238 30.138L30.9472 27.1166L23.5937 19.7601C23.0912 19.2591 22.8956 18.5278 23.0703 17.8461L23.1767 17.3724C23.5959 15.1583 22.9707 12.8544 21.497 11.1664L21.1689 10.8148C20.0928 9.73866 18.7229 9.05043 17.2627 8.79625L18.664 10.1976Z"
        fill="currentColor"
      />
    </svg>
  );
}

/**
 * RC Custom Icon / Flooring (arrow-right variant used in CTA buttons)
 * Source: Figma file 6vDIsV9wf2EUtelGJBnoWA, node I10585:14506;29699:3335;29460:37843
 * SVG exported via Figma MCP asset URL and stored at icons/svg/flooring-arrow.svg
 * data-pending-asset: replace with vite-plugin-svgr import once asset bundle is supplied.
 */
export function FlooringArrowIcon({ size = 16, className, ...rest }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 12 9.33333"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      data-pending-asset="true"
      aria-hidden="true"
      {...rest}
    >
      <path
        d="M11.9348 5.02276C11.9997 4.8526 12.0166 4.66537 11.9835 4.48474C11.9504 4.30411 11.8687 4.13821 11.7487 4.00802L8.31996 0.284209C8.24088 0.195293 8.1463 0.124371 8.04171 0.0755811C7.93713 0.0267908 7.82465 0.0011093 7.71083 3.515e-05C7.59701 -0.001039 7.48414 0.0225155 7.37879 0.0693246C7.27345 0.116134 7.17774 0.18526 7.09725 0.272669C7.01677 0.360079 6.95312 0.464022 6.91002 0.578432C6.86692 0.692843 6.84523 0.815431 6.84622 0.939042C6.84721 1.06265 6.87086 1.18481 6.91578 1.29839C6.9607 1.41197 7.02601 1.5147 7.10788 1.60058L9.07429 3.73618H0.857197C0.629854 3.73618 0.411823 3.83426 0.251067 4.00885C0.0903118 4.18344 0 4.42023 0 4.66713C0 4.91404 0.0903118 5.15083 0.251067 5.32541C0.411823 5.5 0.629854 5.59808 0.857197 5.59808H9.07429L7.10874 7.73276C7.02687 7.81864 6.96156 7.92136 6.91664 8.03494C6.87171 8.14852 6.84806 8.27068 6.84708 8.39429C6.84609 8.5179 6.86778 8.64049 6.91088 8.7549C6.95398 8.86931 7.01763 8.97325 7.09811 9.06066C7.1786 9.14807 7.2743 9.2172 7.37965 9.26401C7.485 9.31082 7.59787 9.33437 7.71169 9.3333C7.82551 9.33222 7.93799 9.30654 8.04257 9.25775C8.14715 9.20896 8.24174 9.13804 8.32081 9.04913L11.7496 5.32532C11.829 5.23865 11.8919 5.13584 11.9348 5.02276Z"
        fill="currentColor"
      />
    </svg>
  );
}
