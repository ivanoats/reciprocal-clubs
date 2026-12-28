import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

type Feature = {
  properties: { name: string; distance_nm: number }
  geometry: { coordinates: [number, number] }
}
type ExportedClub = { name: string; latitude: number; longitude: number }

const readData = (file: string): string => readFileSync(join(process.cwd(), 'data', file), 'utf8')

const { features } = JSON.parse(readData('clubs.geojson')) as { features: Feature[] }
const exported = new Map(
  (JSON.parse(readData('clubs.json')) as { clubs: ExportedClub[] }).clubs.map((club) => [club.name, club]),
)

const EARTH_RADIUS_NM = 3440.065
const radians = (degrees: number): number => (degrees * Math.PI) / 180

const distanceNm = (from: ExportedClub, [longitude, latitude]: [number, number]): number => {
  const h =
    Math.sin(radians(latitude - from.latitude) / 2) ** 2 +
    Math.cos(radians(from.latitude)) *
      Math.cos(radians(latitude)) *
      Math.sin(radians(longitude - from.longitude) / 2) ** 2
  return 2 * EARTH_RADIUS_NM * Math.asin(Math.sqrt(h))
}

describe('curated club data', () => {
  it.each(features.map((feature) => [feature.properties.name, feature] as const))(
    '%s has a matching position and distance',
    (name, { geometry, properties }) => {
      const home = exported.get('Sloop Tavern Yacht Club')!
      const club = exported.get(name)!

      expect(geometry.coordinates).toEqual([club.longitude, club.latitude])
      expect(properties.distance_nm).toBe(Math.round(distanceNm(home, geometry.coordinates)))
    },
  )

  it('places Auckland in the southern and eastern hemispheres', () => {
    const auckland = features.find(({ properties }) => properties.name === 'Royal New Zealand Yacht Squadron')!
    const [longitude, latitude] = auckland.geometry.coordinates
    expect(longitude).toBeCloseTo(174.745, 2)
    expect(latitude).toBeCloseTo(-36.836, 2)
  })
})
