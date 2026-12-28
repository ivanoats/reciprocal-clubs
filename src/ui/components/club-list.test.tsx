import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import type { Club } from '@/domain/club'

import { ClubList } from './club-list'

const club = (name: string, distanceNm: number): Club => ({
  name,
  region: 'Puget Sound North',
  distanceNm,
  website: 'https://example.com',
  address: '1 Dock St',
  phone: '+1 555-111-1111',
  longitude: -122.4,
  latitude: 47.6,
})

const clubs = [club('Port Madison Yacht Club', 6), club('Kingston Cove Yacht Club', 9)]

afterEach(() => {
  cleanup()
})

describe('ClubList', () => {
  it('shows contact details only for the selected club', () => {
    const { rerender } = render(<ClubList clubs={clubs} totalClubs={2} />)
    expect(screen.queryByRole('link')).toBeNull()

    rerender(<ClubList clubs={clubs} selectedClubName="Port Madison Yacht Club" totalClubs={2} />)
    expect(screen.getByRole('button', { name: /Port Madison/ }).getAttribute('aria-expanded')).toBe('true')
    expect(screen.getByRole('link', { name: /Visit website/ }).getAttribute('href')).toBe('https://example.com')
    expect(screen.getByRole('link', { name: /Call/ }).getAttribute('href')).toBe('tel:+15551111111')
  })

  it('selects a club, and clears it when pressed again', () => {
    const onSelectClub = vi.fn()
    const { rerender } = render(<ClubList clubs={clubs} onSelectClub={onSelectClub} totalClubs={2} />)
    fireEvent.click(screen.getByRole('button', { name: /Kingston/ }))
    expect(onSelectClub).toHaveBeenLastCalledWith('Kingston Cove Yacht Club')

    rerender(
      <ClubList clubs={clubs} onSelectClub={onSelectClub} selectedClubName="Kingston Cove Yacht Club" totalClubs={2} />,
    )
    fireEvent.click(screen.getByRole('button', { name: /Kingston/ }))
    expect(onSelectClub).toHaveBeenLastCalledWith(undefined)
  })

  it('counts filtered clubs against the total', () => {
    render(<ClubList clubs={clubs} totalClubs={68} />)
    expect(screen.getByRole('heading', { name: '2 of 68 clubs' })).not.toBeNull()
  })

  it('suggests a way forward when nothing matches', () => {
    render(<ClubList clubs={[]} totalClubs={68} />)
    expect(screen.getByText(/No clubs match/)).not.toBeNull()
  })

  it('links to the rest of the region from an open club', () => {
    render(
      <ClubList
        clubs={clubs}
        regionCounts={{ 'Puget Sound North': 7 }}
        selectedClubName="Port Madison Yacht Club"
        totalClubs={68}
      />,
    )
    expect(screen.getByRole('link', { name: 'See all 7 clubs in Puget Sound North' }).getAttribute('href')).toBe(
      '/?region=Puget%20Sound%20North',
    )
  })

  it('leaves the region link out when it would change nothing', () => {
    const { rerender } = render(
      <ClubList
        clubs={clubs}
        regionCounts={{ 'Puget Sound North': 2 }}
        selectedClubName="Port Madison Yacht Club"
        totalClubs={68}
      />,
    )
    expect(screen.queryByRole('link', { name: /See all/ })).toBeNull()

    const loneClub = { ...club('Hawaii Yacht Club', 2400), region: 'Hawaii' }
    rerender(
      <ClubList
        clubs={[...clubs, loneClub]}
        regionCounts={{ 'Puget Sound North': 7, Hawaii: 1 }}
        selectedClubName="Hawaii Yacht Club"
        totalClubs={68}
      />,
    )
    expect(screen.queryByRole('link', { name: /See all/ })).toBeNull()
  })
})
