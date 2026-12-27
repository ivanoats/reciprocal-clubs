'use client'

import { useEffect, useRef } from 'react'

import { formatDistance, type Club } from '@/domain/club'

import { css } from '../../../styled-system/css'
import { stack } from '../../../styled-system/patterns'
import { card } from '../../../styled-system/recipes'
import { ClubDetails } from './club-details'

type ClubListProps = {
  clubs: Club[]
  totalClubs: number
  selectedClubName?: string
  onSelectClub?: (clubName: string | undefined) => void
}

const countLabel = (shown: number, total: number): string =>
  shown === total ? `${total} clubs` : `${shown} of ${total} clubs`

export const ClubList = ({ clubs, totalClubs, selectedClubName, onSelectClub }: ClubListProps) => {
  const selectedRowRef = useRef<HTMLLIElement | null>(null)

  // Picking a marker can select a row that is far down the list.
  useEffect(() => {
    if (!selectedClubName) return
    const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    selectedRowRef.current?.scrollIntoView?.({ block: 'nearest', behavior: reduceMotion ? 'auto' : 'smooth' })
  }, [selectedClubName])

  return (
    <section aria-labelledby="club-list-heading" className={stack({ gap: '3' })}>
      <div>
        <h2
          className={css({ fontSize: 'displaySm', lineHeight: 'displaySm', fontWeight: '700' })}
          id="club-list-heading"
        >
          {countLabel(clubs.length, totalClubs)}
        </h2>
        {clubs.length > 0 ? (
          <p className={css({ color: 'ink.muted', fontSize: 'bodySm', lineHeight: 'bodySm' })}>
            Nautical miles from Seattle, nearest first
          </p>
        ) : null}
      </div>

      {clubs.length === 0 ? (
        <p className={card()}>No clubs match. Try a shorter search, or choose All regions.</p>
      ) : (
        <ul className={`${card()} ${css({ listStyle: 'none', p: '0', overflow: 'clip' })}`}>
          {clubs.map((club, index) => {
            const isSelected = selectedClubName === club.name
            const detailsId = `club-details-${index}`

            return (
              <li
                key={club.name}
                className={css({
                  borderColor: 'border',
                  borderTopWidth: '1px',
                  _first: { borderTopWidth: '0' },
                  // Keeps the row clear of the sticky map on small screens.
                  scrollMarginTop: { base: 'calc(max(40dvh, 260px) + 8px)', lg: '6' },
                  scrollMarginBottom: '6',
                })}
                ref={isSelected ? selectedRowRef : undefined}
              >
                <h3>
                  <button
                    aria-controls={isSelected ? detailsId : undefined}
                    aria-expanded={isSelected}
                    className={css({
                      display: 'grid',
                      gridTemplateColumns: 'minmax(0, 1fr) auto',
                      columnGap: '4',
                      alignItems: 'baseline',
                      w: 'full',
                      px: '4',
                      py: '3',
                      textAlign: 'left',
                      cursor: 'pointer',
                      _hover: { bg: 'surface.100' },
                      _focusVisible: { outlineOffset: '-2px' },
                    })}
                    onClick={() => onSelectClub?.(isSelected ? undefined : club.name)}
                    type="button"
                  >
                    <span
                      className={css({
                        fontWeight: '600',
                        overflowWrap: 'anywhere',
                        color: isSelected ? 'accent' : 'ink',
                      })}
                    >
                      {club.name}
                    </span>
                    <span
                      className={css({ fontVariantNumeric: 'tabular-nums', fontSize: 'bodySm', lineHeight: 'bodySm' })}
                    >
                      {formatDistance(club)}
                    </span>
                    <span className={css({ color: 'ink.muted', fontSize: 'bodySm', lineHeight: 'bodySm' })}>
                      {club.region}
                    </span>
                  </button>
                </h3>
                {isSelected ? <ClubDetails club={club} id={detailsId} /> : null}
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}
