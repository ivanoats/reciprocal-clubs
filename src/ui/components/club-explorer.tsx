'use client'

import dynamic from 'next/dynamic'
import { useEffect, useState } from 'react'

import type { Club } from '@/domain/club'

import { css } from '../../../styled-system/css'
import { ClubList } from './club-list'

// Only the map needs the browser. The list renders on the server, so clubs are
// readable before MapLibre arrives.
const MapView = dynamic(() => import('./map-view').then((mod) => mod.MapView), {
  ssr: false,
  loading: () => (
    <div className={css({ h: 'full', display: 'grid', placeItems: 'center', color: 'ink.muted' })} role="status">
      Loading map…
    </div>
  ),
})

type ClubExplorerProps = {
  clubs: Club[]
  totalClubs: number
  regionCounts: Record<string, number>
  initialSelectedClubName?: string
}

export const ClubExplorer = ({ clubs, totalClubs, regionCounts, initialSelectedClubName }: ClubExplorerProps) => {
  const [selectedClubName, setSelectedClubName] = useState<string | undefined>(initialSelectedClubName)
  // On phones the map runs edge to edge and stays in view while the list
  // scrolls under it, unless the screen is too short to share.
  const mapWrapperClass = css({
    overflow: 'hidden',
    bg: 'surface.200',
    borderColor: 'border',
    borderStyle: 'solid',
    borderWidth: { base: '1px 0', lg: '1px' },
    borderRadius: { base: '0', lg: 'md' },
    mx: { base: '-4', md: '-6', lg: '0' },
    h: { base: '40dvh', lg: 'min(calc(100dvh - 48px), 720px)' },
    minH: '260px',
    zIndex: '1',
    top: { base: '0', lg: '6' },
    '@media (min-height: 600px)': { position: 'sticky' },
  })

  useEffect(() => {
    if (typeof window === 'undefined') {
      return
    }
    const url = new URL(window.location.href)
    const currentSelected = url.searchParams.get('club') ?? undefined
    if (currentSelected === selectedClubName) {
      return
    }
    if (selectedClubName) {
      url.searchParams.set('club', selectedClubName)
    } else {
      url.searchParams.delete('club')
    }
    window.history.replaceState(window.history.state, '', url.toString())
  }, [selectedClubName])

  return (
    <div
      className={css({
        display: 'grid',
        gap: '6',
        alignItems: 'start',
        gridTemplateColumns: { base: 'minmax(0, 1fr)', lg: 'minmax(0, 3fr) minmax(0, 2fr)' },
      })}
    >
      <div className={mapWrapperClass}>
        <MapView clubs={clubs} onSelectClub={setSelectedClubName} selectedClubName={selectedClubName} />
      </div>
      <ClubList
        clubs={clubs}
        onSelectClub={setSelectedClubName}
        regionCounts={regionCounts}
        selectedClubName={selectedClubName}
        totalClubs={totalClubs}
      />
    </div>
  )
}
