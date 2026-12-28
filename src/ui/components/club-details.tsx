import type { Club } from '@/domain/club'

import { css } from '../../../styled-system/css'
import { stack } from '../../../styled-system/patterns'
import { button } from '../../../styled-system/recipes'
import { ExternalLinkIcon, PhoneIcon, PinIcon } from './icons'

type ClubDetailsProps = {
  club: Club
  id?: string
  // How many clubs share this region. Left out when the list already shows just that region.
  regionTotal?: number
}

const normalizePhoneHref = (phone: string): string => phone.replace(/[^\d+]/g, '')

const hasPhone = (phone: Club['phone']): phone is string => typeof phone === 'string' && phone.length > 0

const buttonIconClass = css({ display: 'inline-flex', alignItems: 'center', gap: '2' })

export const ClubDetails = ({ club, id, regionTotal = 0 }: ClubDetailsProps) => {
  return (
    <div
      className={`${stack({ gap: '3', px: '4', pt: '2', pb: '4' })} ${css({
        // Opening a club is the one moment that moves.
        '@media (prefers-reduced-motion: no-preference)': {
          transition: 'opacity 200ms ease-out, translate 200ms ease-out',
          '@starting-style': { opacity: 0, translate: '0 -8px' },
        },
      })}`}
      id={id}
    >
      <address className={css({ display: 'flex', gap: '2', fontStyle: 'normal' })}>
        <PinIcon className={css({ mt: '3px', color: 'accent' })} />
        {club.address}
      </address>
      <div className={css({ display: 'flex', flexWrap: 'wrap', gap: '2' })}>
        <a
          className={`${button({ variant: 'primary' })} ${buttonIconClass}`}
          href={club.website}
          rel="noreferrer"
          target="_blank"
        >
          Visit website
          <ExternalLinkIcon />
          <span className={css({ srOnly: true })}> (opens in a new tab)</span>
        </a>
        {hasPhone(club.phone) ? (
          <a
            className={`${button({ variant: 'secondary' })} ${buttonIconClass}`}
            href={`tel:${normalizePhoneHref(club.phone)}`}
          >
            <PhoneIcon />
            Call {club.phone}
          </a>
        ) : null}
      </div>
      {regionTotal > 1 ? (
        <a
          className={css({
            alignSelf: 'flex-start',
            display: 'inline-flex',
            alignItems: 'center',
            minH: '44px',
            my: '-2',
            fontSize: 'bodySm',
            lineHeight: 'bodySm',
          })}
          href={`/?region=${encodeURIComponent(club.region)}`}
        >
          See all {regionTotal} clubs in {club.region}
        </a>
      ) : null}
    </div>
  )
}
