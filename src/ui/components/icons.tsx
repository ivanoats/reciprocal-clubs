import type { ReactNode } from 'react'

import { css, cx } from '../../../styled-system/css'

type IconProps = {
  className?: string
}

// Every icon here sits next to text, or inside a labelled control, that already
// says the same thing, so all of them are hidden from assistive technology.
const Icon = ({ className, children }: IconProps & { children: ReactNode }) => (
  <svg
    aria-hidden="true"
    className={cx(css({ flexShrink: 0 }), className)}
    fill="none"
    focusable="false"
    height="18"
    stroke="currentColor"
    strokeLinecap="round"
    strokeLinejoin="round"
    strokeWidth="2"
    viewBox="0 0 24 24"
    width="18"
  >
    {children}
  </svg>
)

export const CompassIcon = ({ className }: IconProps) => (
  <Icon className={className}>
    <circle cx="12" cy="12" r="10.5" strokeWidth="1.25" />
    <path d="M12 3.5 14 10l6.5 2-6.5 2-2 6.5-2-6.5-6.5-2 6.5-2Z" fill="currentColor" stroke="none" />
  </Icon>
)

export const SearchIcon = ({ className }: IconProps) => (
  <Icon className={className}>
    <circle cx="11" cy="11" r="7" />
    <path d="m20 20-4-4" />
  </Icon>
)

export const ContrastIcon = ({ className }: IconProps) => (
  <Icon className={className}>
    <circle cx="12" cy="12" r="10" />
    <path d="M12 2a10 10 0 0 0 0 20Z" fill="currentColor" stroke="none" />
  </Icon>
)

export const PinIcon = ({ className }: IconProps) => (
  <Icon className={className}>
    <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
    <circle cx="12" cy="10" r="3" />
  </Icon>
)

export const PhoneIcon = ({ className }: IconProps) => (
  <Icon className={className}>
    <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
  </Icon>
)

export const ExternalLinkIcon = ({ className }: IconProps) => (
  <Icon className={className}>
    <path d="M15 3h6v6" />
    <path d="M10 14 21 3" />
    <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
  </Icon>
)

// The lower edge of the selected club's name. It takes the color of the block above it.
export const WaveEdge = ({ className }: IconProps) => (
  <svg
    aria-hidden="true"
    className={cx(css({ display: 'block', w: 'full', h: '10px' }), className)}
    fill="currentColor"
    focusable="false"
    preserveAspectRatio="none"
    viewBox="0 0 480 10"
  >
    <path d="M0 0H480V5Q465 10 450 5T420 5T390 5T360 5T330 5T300 5T270 5T240 5T210 5T180 5T150 5T120 5T90 5T60 5T30 5T0 5Z" />
  </svg>
)
