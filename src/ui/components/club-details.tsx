import type { Club } from '@/domain/club'

import { css } from '../../../styled-system/css'
import { stack } from '../../../styled-system/patterns'
import { button } from '../../../styled-system/recipes'

type ClubDetailsProps = {
  club: Club
  id?: string
}

const normalizePhoneHref = (phone: string): string => phone.replace(/[^\d+]/g, '')

const hasPhone = (phone: Club['phone']): phone is string => typeof phone === 'string' && phone.length > 0

export const ClubDetails = ({ club, id }: ClubDetailsProps) => {
  return (
    <div className={stack({ gap: '3', px: '4', pb: '4' })} id={id}>
      <address className={css({ fontStyle: 'normal' })}>{club.address}</address>
      <div className={css({ display: 'flex', flexWrap: 'wrap', gap: '2' })}>
        <a className={button({ variant: 'primary' })} href={club.website} rel="noreferrer" target="_blank">
          Visit website
          <span className={css({ srOnly: true })}> (opens in a new tab)</span>
        </a>
        {hasPhone(club.phone) ? (
          <a className={button({ variant: 'secondary' })} href={`tel:${normalizePhoneHref(club.phone)}`}>
            Call {club.phone}
          </a>
        ) : null}
      </div>
    </div>
  )
}
