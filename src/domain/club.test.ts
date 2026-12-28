import { describe, expect, it } from 'vitest'

import { clubMatchesFilters, compareByDistance, countByRegion, formatDistance, type Club } from './club'

const sampleClub: Club = {
  name: 'Anacortes Yacht Club',
  region: 'Northern Inland Waters',
  distanceNm: 58,
  website: 'http://www.anacortesyachtclub.org',
  address: '611 T Ave, Anacortes, WA 98221',
  phone: '+1 360-293-5277',
  longitude: -122.605,
  latitude: 48.5125,
}

describe('countByRegion', () => {
  it('counts the clubs in each region', () => {
    const other = { ...sampleClub, region: 'Hawaii' }
    expect(countByRegion([sampleClub, other, sampleClub])).toEqual({ 'Northern Inland Waters': 2, Hawaii: 1 })
  })
})

describe('clubMatchesFilters', () => {
  it('matches exact region in a case-insensitive way', () => {
    expect(clubMatchesFilters(sampleClub, { region: 'northern inland waters' })).toBe(true)
  })

  it('rejects clubs from different regions', () => {
    expect(clubMatchesFilters(sampleClub, { region: 'vancouver area' })).toBe(false)
  })

  it('matches free text query against name and address', () => {
    expect(clubMatchesFilters(sampleClub, { query: 'anacortes' })).toBe(true)
    expect(clubMatchesFilters(sampleClub, { query: '611 t ave' })).toBe(true)
  })
})

describe('club distance', () => {
  const unlisted: Club = { ...sampleClub, name: 'Juneau Yacht Club', distanceNm: 0 }

  it('formats a known distance in nautical miles', () => {
    expect(formatDistance(sampleClub)).toBe('58 nm')
  })

  it('does not present a missing distance as zero', () => {
    expect(formatDistance(unlisted)).toBe('Distance not listed')
  })

  it('sorts nearest first, with unlisted distances last', () => {
    const near: Club = { ...sampleClub, name: 'Near', distanceNm: 6 }
    expect([unlisted, sampleClub, near].sort(compareByDistance)).toEqual([near, sampleClub, unlisted])
    expect([near, unlisted].sort(compareByDistance)).toEqual([near, unlisted])
  })
})
