import { useEffect, useState } from 'react'
import type * as maplibregl from 'maplibre-gl'

import type { Club } from '@/domain/club'
import {
  CLUB_COLOR,
  CLUB_LAYER_ID,
  CHART_DETAIL_MIN_ZOOM,
  INITIAL_PNW_BOUNDS,
  SELECTED_CLUB_COLOR,
} from '@/ui/map-constants'

// Wider than this and the clubs no longer share a useful view. The full list
// reaches from Hawaii to the Columbia River, but most clubs are in the Northwest.
const MAX_FIT_SPAN_DEGREES = 15

type Bounds = [[number, number], [number, number]]

export const boundsForClubs = (clubs: Club[]): Bounds => {
  if (clubs.length === 0) return INITIAL_PNW_BOUNDS
  const longitudes = clubs.map((club) => club.longitude)
  const latitudes = clubs.map((club) => club.latitude)
  const [west, east] = [Math.min(...longitudes), Math.max(...longitudes)]
  if (east - west > MAX_FIT_SPAN_DEGREES) return INITIAL_PNW_BOUNDS
  return [[west, Math.min(...latitudes)], [east, Math.max(...latitudes)]]
}

export const useMapViewport = (
  map: maplibregl.Map | null,
  clubs: Club[],
  selectedClubName?: string,
) => {
  const [zoom, setZoom] = useState(4.5)

  // Zoom tracking — registered once after map creation.
  useEffect(() => {
    if (!map) return
    const track = () => setZoom(map.getZoom())
    map.on('zoom', track)
    map.on('zoomend', track)
    track()
    // skipcq: JS-0045
    return () => {
      map.off('zoom', track)
      map.off('zoomend', track)
    }
  }, [map])

  // Fits the map to the filtered clubs, on load and whenever the filters change.
  useEffect(() => {
    if (!map) return
    const fit = () => { map.fitBounds(boundsForClubs(clubs), { padding: 36, maxZoom: 11, duration: 0 }) }
    if (map.isStyleLoaded()) {
      fit()
    } else {
      map.once('load', fit)
      // skipcq: JS-0045
      return () => { map.off('load', fit) }
    }
  }, [clubs, map])

  // Club selection — highlight marker and fly to club.
  useEffect(() => {
    if (!map) return

    const highlight = () => {
      if (!map.getLayer(CLUB_LAYER_ID)) return

      map.setPaintProperty(CLUB_LAYER_ID, 'circle-color', [
        'case',
        ['==', ['get', 'name'], selectedClubName ?? ''],
        SELECTED_CLUB_COLOR,
        CLUB_COLOR,
      ])
    }

    const apply = () => {
      highlight()
      const selectedClub = clubs.find((c) => c.name === selectedClubName)
      if (!selectedClub) return

      map.easeTo({
        center: [selectedClub.longitude, selectedClub.latitude],
        zoom: Math.max(map.getZoom(), CHART_DETAIL_MIN_ZOOM),
        duration: 450,
      })
    }

    // A style replacement recreates the marker layer. Keep the current viewport.
    map.on('style.load', highlight)
    if (map.getLayer(CLUB_LAYER_ID)) apply()
    else map.once('load', apply)
    return () => {
      map.off('style.load', highlight)
      map.off('load', apply)
    }
  }, [clubs, map, selectedClubName])

  return { zoom }
}
