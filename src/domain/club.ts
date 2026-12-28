export type Club = {
  name: string
  region: string
  distanceNm: number
  website: string
  address: string
  phone?: string
  longitude: number
  latitude: number
}

export type ClubFilters = {
  region?: string
  query?: string
}

export const normalizeText = (value: string): string => value.trim().toLowerCase()

export const clubMatchesFilters = (club: Club, filters: ClubFilters): boolean => {
  const regionFilter = normalizeText(filters.region ?? '')
  const queryFilter = normalizeText(filters.query ?? '')

  if (regionFilter && normalizeText(club.region) !== regionFilter) {
    return false
  }

  if (!queryFilter) {
    return true
  }

  const searchable = [club.name, club.region, club.address].map(normalizeText).join(' ')
  return searchable.includes(queryFilter)
}

export const countByRegion = (clubs: Club[]): Record<string, number> => {
  const counts: Record<string, number> = {}
  for (const { region } of clubs) counts[region] = (counts[region] ?? 0) + 1
  return counts
}

// The source data records 0 when it has no distance for a club.
export const hasKnownDistance = (club: Club): boolean => club.distanceNm > 0

export const formatDistance = (club: Club): string =>
  hasKnownDistance(club) ? `${club.distanceNm} nm` : 'Distance not listed'

export const compareByDistance = (a: Club, b: Club): number => {
  const [aKnown, bKnown] = [hasKnownDistance(a), hasKnownDistance(b)]
  if (aKnown !== bKnown) return aKnown ? -1 : 1
  return a.distanceNm - b.distanceNm
}
