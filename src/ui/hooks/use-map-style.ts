import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { SourceSpecification, StyleSpecification } from 'maplibre-gl'

import {
  type MapMode,
  NOAA_MIN_ZOOM,
  MAPLIBRE_GLYPHS_URL,
  PMTILES_ARCHIVE_URLS,
  CHART_BOUNDS,
  CHART_MIN_ZOOM,
  CHART_MAX_ZOOM,
  NOAA_CHART_ATTRIBUTION,
  NOAA_WMTS_TILE_URL,
  NOAA_WMTS_MAX_ZOOM,
} from '@/ui/map-constants'

const NAUTICAL_RASTER_PAINT = {
  'raster-opacity': 1,
  'raster-resampling': 'nearest' as const,
  'raster-contrast': 0.08,
  'raster-saturation': 0.12,
}

export const createBaseStyle = (mapMode: MapMode, seamap?: StyleSpecification): StyleSpecification => {
  const isNautical = mapMode === 'nautical'
  const isWmts = mapMode === 'wmts'

  const nauticalSources: Record<string, SourceSpecification> = Object.fromEntries(
    PMTILES_ARCHIVE_URLS.map((url, i) => [
      `noaa-${i}`,
      {
        type: 'raster' as const,
        url,
        tileSize: 256,
        bounds: CHART_BOUNDS,
        minzoom: CHART_MIN_ZOOM,
        maxzoom: CHART_MAX_ZOOM,
        attribution: i === 0 ? NOAA_CHART_ATTRIBUTION : '',
      },
    ])
  )

  const nauticalLayers = PMTILES_ARCHIVE_URLS.map((_, i) => ({
    id: `nautical-base-${i}`,
    type: 'raster' as const,
    source: `noaa-${i}`,
    minzoom: NOAA_MIN_ZOOM,
    paint: NAUTICAL_RASTER_PAINT,
  }))

  if (isNautical && seamap) {
    return {
      ...seamap,
      sources: { ...seamap.sources, ...nauticalSources },
      layers: [...seamap.layers, ...nauticalLayers],
    }
  }

  const layers: NonNullable<StyleSpecification['layers']> = isNautical
    ? [
        { id: 'map-background', type: 'background', paint: { 'background-color': '#eef2f6' } },
        {
          id: 'osm-base',
          type: 'raster' as const,
          source: 'osm',
          paint: { 'raster-opacity': 0.85, 'raster-saturation': -0.25 },
        },
        ...nauticalLayers,
      ]
    : isWmts
      ? [
          { id: 'map-background', type: 'background', paint: { 'background-color': '#d7e3ef' } },
          {
            id: 'osm-base',
            type: 'raster' as const,
            source: 'osm',
            paint: { 'raster-opacity': 0.85, 'raster-saturation': -0.25 },
          },
          { id: 'noaa-wmts-base', type: 'raster' as const, source: 'wmts-noaa-charts', minzoom: 4 },
        ]
      : [
          { id: 'map-background', type: 'background', paint: { 'background-color': '#d7e3ef' } },
          { id: 'base-map', type: 'raster', source: 'osm' },
        ]

  const wmtsSources: Record<string, SourceSpecification> = isWmts
    ? {
        'wmts-noaa-charts': {
          type: 'raster' as const,
          tiles: [NOAA_WMTS_TILE_URL],
          tileSize: 256,
          maxzoom: NOAA_WMTS_MAX_ZOOM,
          attribution: NOAA_CHART_ATTRIBUTION,
        },
      }
    : {}

  return {
    version: 8,
    glyphs: MAPLIBRE_GLYPHS_URL,
    sources: {
      osm: {
        type: 'raster',
        tiles: ['https://tile.openstreetmap.org/{z}/{x}/{y}.png'],
        tileSize: 256,
        attribution: '&copy; OpenStreetMap contributors',
      },
      ...(isNautical ? nauticalSources : {}),
      ...wmtsSources,
    },
    layers,
  }
}

const SEAMAP_URL = 'https://tiles.openwaters.io/seamap/style.json'

export const useMapStyle = (mapMode: MapMode) => {
  const [seamap, setSeamap] = useState<StyleSpecification | null>()
  const hasFetchedRef = useRef(false)

  useEffect(() => {
    if (mapMode !== 'nautical' || hasFetchedRef.current) return
    const controller = new AbortController()
    const timer = window.setTimeout(() => controller.abort(), 10000)
    let active = true
    fetch(SEAMAP_URL, { signal: controller.signal })
      .then(async response => {
        if (!response.ok) throw new Error(response.statusText)
        const style: StyleSpecification = await response.json()
        if (
          style.version !== 8 || !style.sources?.seamap || !style.glyphs ||
          !Array.isArray(style.layers) || !style.layers.length
        ) {
          throw new Error('Invalid Seamap style')
        }
        if (!active) return
        hasFetchedRef.current = true
        setSeamap(style)
      })
      .catch(() => { if (active) setSeamap(null) })
      .finally(() => window.clearTimeout(timer))
    return () => {
      active = false
      window.clearTimeout(timer)
      controller.abort()
    }
  }, [mapMode])

  // A style that MapLibre rejects would fail again, so it is not refetched.
  const rejectSeamap = useCallback(() => setSeamap(null), [])

  const base = seamap ?? undefined
  const style = useMemo(() => createBaseStyle(mapMode, base), [mapMode, base])
  return { style, seamap, rejectSeamap }
}
