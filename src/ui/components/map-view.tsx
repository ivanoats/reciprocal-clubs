'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import * as maplibregl from 'maplibre-gl'
import { createNoaaProtocol } from '@/ui/noaa-tiles'

import { formatDistance, type Club } from '@/domain/club'
import {
  type MapMode,
  SOURCE_ID,
  CLUSTER_LAYER_ID,
  CLUSTER_COUNT_LAYER_ID,
  CLUB_COLOR,
  CLUB_LAYER_ID,
  INITIAL_CENTER,
} from '@/ui/map-constants'
import { createBaseStyle, useMapStyle } from '@/ui/hooks/use-map-style'
import { useMapViewport } from '@/ui/hooks/use-map-viewport'
import { useNauticalSourceHealth } from '@/ui/hooks/use-nautical-source-health'
import { CHART_DETAIL_MIN_ZOOM, NOAA_MIN_ZOOM } from '@/ui/map-constants'
import { css } from '../../../styled-system/css'

type MapViewProps = {
  clubs: Club[]
  selectedClubName?: string
  onSelectClub?: (clubName: string) => void
}

let hasRegisteredPmtilesProtocol = false

const buildFeatureCollection = (clubs: Club[]) => ({
  type: 'FeatureCollection' as const,
  features: clubs.map((club) => ({
    type: 'Feature' as const,
    properties: { name: club.name, region: club.region, distance: formatDistance(club) },
    geometry: {
      type: 'Point' as const,
      coordinates: [club.longitude, club.latitude] as [number, number],
    },
  })),
})

// Adds the GeoJSON source and club layers only — no event handlers, safe to call after each style swap.
const addClubLayers = (map: maplibregl.Map, data: ReturnType<typeof buildFeatureCollection>) => {
  if (!map.getSource(SOURCE_ID)) {
    map.addSource(SOURCE_ID, { type: 'geojson', data, cluster: true, clusterMaxZoom: 9, clusterRadius: 42 })
  }

  if (!map.getLayer(CLUSTER_LAYER_ID)) {
    map.addLayer({
      id: CLUSTER_LAYER_ID,
      type: 'circle',
      source: SOURCE_ID,
      filter: ['has', 'point_count'],
      paint: {
        'circle-color': CLUB_COLOR,
        'circle-radius': ['step', ['get', 'point_count'], 18, 12, 24, 32, 30],
        'circle-opacity': 0.9,
        'circle-stroke-color': '#ffffff',
        'circle-stroke-width': 2,
      },
    })
  }

  if (!map.getLayer(CLUSTER_COUNT_LAYER_ID)) {
    map.addLayer({
      id: CLUSTER_COUNT_LAYER_ID,
      type: 'symbol',
      source: SOURCE_ID,
      filter: ['has', 'point_count'],
      layout: {
        'text-field': ['get', 'point_count_abbreviated'],
        'text-font': [map.getSource('seamap') ? 'Noto Sans SemiBold' : 'Open Sans Bold'],
        'text-allow-overlap': true,
        'text-size': 12,
      },
      paint: { 'text-color': '#ffffff' },
    })
  }

  if (!map.getLayer(CLUB_LAYER_ID)) {
    map.addLayer({
      id: CLUB_LAYER_ID,
      type: 'circle',
      source: SOURCE_ID,
      filter: ['!', ['has', 'point_count']],
      paint: {
        'circle-color': CLUB_COLOR,
        'circle-stroke-color': '#ffffff',
        'circle-stroke-width': 2,
        'circle-radius': 7,
      },
    })
  }
}

export const MapView = ({ clubs, selectedClubName, onSelectClub }: MapViewProps) => {
  const containerRef = useRef<HTMLDivElement | null>(null)
  const mapRef = useRef<maplibregl.Map | null>(null)
  const onSelectClubRef = useRef<MapViewProps['onSelectClub']>(onSelectClub)
  const featureCollectionRef = useRef<ReturnType<typeof buildFeatureCollection> | null>(null)
  const [mapMode, setMapMode] = useState<MapMode>('nautical')
  const [map, setMap] = useState<maplibregl.Map | null>(null)

  const { style: mapStyle, seamap, rejectSeamap } = useMapStyle(mapMode)
  const { zoom } = useMapViewport(map, clubs, selectedClubName)
  const { loaded: noaaLoaded, errorCount: noaaErrorCount, lastError: lastNauticalError } =
    useNauticalSourceHealth(map, mapMode)

  const fallbackLabel = seamap === null ? 'OSM (Seamap unavailable)' : 'Loading Seamap'
  const baseLabel = seamap ? 'Seamap' : fallbackLabel
  const noaaLabel = noaaLoaded ? 'NOAA (US)' : 'Loading NOAA (US)'

  const featureCollection = useMemo(() => buildFeatureCollection(clubs), [clubs])

  useEffect(() => {
    featureCollectionRef.current = featureCollection
  }, [featureCollection])

  useEffect(() => {
    onSelectClubRef.current = onSelectClub
  }, [onSelectClub])

  useEffect(() => {
    if (hasRegisteredPmtilesProtocol) return
    // MapLibre 6 can't locate its own worker inside a bundle, so point it at the emitted asset.
    maplibregl.setWorkerUrl(new URL('maplibre-gl/dist/maplibre-gl-worker.mjs', import.meta.url).toString())
    maplibregl.addProtocol('pmtiles', createNoaaProtocol())
    hasRegisteredPmtilesProtocol = true
  }, [])

  // Stable map creation — runs once on mount, never on mode/style changes.
  useEffect(() => {
    if (!containerRef.current) return

    const map = new maplibregl.Map({
      container: containerRef.current,
      style: createBaseStyle('nautical'),
      center: INITIAL_CENTER,
      zoom: 4.5,
      cancelPendingTileRequestsWhileZooming: false,
    })
    map.addControl(new maplibregl.NavigationControl({ showCompass: false }), 'top-left')
    mapRef.current = map
    setMap(map)

    const resizeObserver = new ResizeObserver(() => map.resize())
    resizeObserver.observe(containerRef.current)

    map.on('move', () => map.triggerRepaint())

    map.on('style.load', () => {
      addClubLayers(map, featureCollectionRef.current ?? buildFeatureCollection([]))
    })

    map.on('load', () => {

      map.on('click', CLUSTER_LAYER_ID, (event) => {
        const features = map.queryRenderedFeatures(event.point, { layers: [CLUSTER_LAYER_ID] })
        const clusterFeature = features[0]
        if (!clusterFeature) return
        const clusterId = clusterFeature.properties?.cluster_id as number | undefined
        const source = map.getSource(SOURCE_ID) as maplibregl.GeoJSONSource | undefined
        if (!source || clusterId === undefined) return
        source.getClusterExpansionZoom(clusterId).then((zoom) => {
          const coords = clusterFeature.geometry?.type === 'Point' ? clusterFeature.geometry.coordinates : undefined
          if (!coords) return
          map.easeTo({ center: coords as [number, number], zoom })
        })
      })

      map.on('click', CLUB_LAYER_ID, (event) => {
        const feature = event.features?.[0]
        if (!feature || feature.geometry.type !== 'Point') return
        const name = typeof feature.properties?.name === 'string' ? feature.properties.name : undefined
        const region = typeof feature.properties?.region === 'string' ? feature.properties.region : ''
        const distance = typeof feature.properties?.distance === 'string' ? feature.properties.distance : ''
        if (!name) return
        new maplibregl.Popup({ offset: 12 })
          .setLngLat(feature.geometry.coordinates as [number, number])
          .setHTML(`<strong>${name}</strong><br/>${region}<br/>${distance}`)
          .addTo(map)
        onSelectClubRef.current?.(name)
      })

      map.on('mouseenter', CLUSTER_LAYER_ID, () => { map.getCanvas().style.cursor = 'pointer' })
      map.on('mouseleave', CLUSTER_LAYER_ID, () => { map.getCanvas().style.cursor = '' })
      map.on('mouseenter', CLUB_LAYER_ID, () => { map.getCanvas().style.cursor = 'pointer' })
      map.on('mouseleave', CLUB_LAYER_ID, () => { map.getCanvas().style.cursor = '' })
    })

    // skipcq: JS-0045
    return () => {
      resizeObserver.disconnect()
      map.remove()
      mapRef.current = null
      setMap(null)
    }
  }, [])

  // Style swap — preserves viewport when the basemap mode changes.
  const lastStyleRef = useRef(mapStyle)

  useEffect(() => {
    if (!map) return
    if (lastStyleRef.current === mapStyle) return

    lastStyleRef.current = mapStyle

    // MapLibre reports an invalid style as an error and never fires style.load,
    // which would leave the map without a basemap or club markers.
    const stopWatching = () => {
      map.off('error', onStyleError)
      map.off('style.load', stopWatching)
    }
    const onStyleError = (event: maplibregl.ErrorEvent) => {
      stopWatching()
      console.error('Map style rejected', event.error)
      if (mapStyle.sources.seamap) rejectSeamap()
    }
    map.on('error', onStyleError)
    map.on('style.load', stopWatching)
    map.setStyle(mapStyle, { diff: false })
    return stopWatching
  }, [map, mapStyle, rejectSeamap])

  // GeoJSON data update — pushes new club data to the existing source.
  useEffect(() => {
    const map = mapRef.current
    if (!map) return
    const source = map.getSource(SOURCE_ID) as maplibregl.GeoJSONSource | undefined
    source?.setData(featureCollection)
  }, [featureCollection])

  return (
    <div className={css({ position: 'relative', w: 'full', h: 'full' })}>
      <div
        className={css({
          position: 'absolute',
          top: '3',
          right: '3',
          zIndex: 1,
          display: 'flex',
          gap: '1',
          rounded: 'full',
          border: '1px solid',
          borderColor: 'borderSubtle',
          bg: 'var(--colors-bg-surface, white)',
          color: 'var(--colors-text-primary, #0f172a)',
          p: '1',
          boxShadow: 'md',
          opacity: 0.98,
          '& button': { minH: '44px' },
          '& button[aria-pressed=true]': { bg: 'accent', color: 'accent.ink' },
        })}
      >
        <button
          className={css({
            cursor: 'pointer',
            rounded: 'full',
            px: '3',
            py: '1.5',
            fontSize: 'sm',
            fontWeight: '600',
            color: mapMode === 'nautical' ? 'textPrimary' : 'textMuted',
            bg: mapMode === 'nautical' ? 'var(--colors-bg-canvas, #e2e8f0)' : 'bgSurface',
            boxShadow: mapMode === 'nautical' ? 'sm' : 'none',
          })}
          onClick={() => setMapMode('nautical')}
          aria-pressed={mapMode === 'nautical'}
          type="button"
        >
          Chart
        </button>
        <button
          className={css({
            cursor: 'pointer',
            rounded: 'full',
            px: '3',
            py: '1.5',
            fontSize: 'sm',
            fontWeight: '600',
            color: mapMode === 'standard' ? 'textPrimary' : 'textMuted',
            bg: mapMode === 'standard' ? 'var(--colors-bg-canvas, #e2e8f0)' : 'bgSurface',
            boxShadow: mapMode === 'standard' ? 'sm' : 'none',
          })}
          onClick={() => setMapMode('standard')}
          aria-pressed={mapMode === 'standard'}
          type="button"
        >
          Standard
        </button>
        <button
          className={css({
            cursor: 'pointer',
            rounded: 'full',
            px: '3',
            py: '1.5',
            fontSize: 'sm',
            fontWeight: '600',
            color: mapMode === 'wmts' ? 'textPrimary' : 'textMuted',
            bg: mapMode === 'wmts' ? 'var(--colors-bg-canvas, #e2e8f0)' : 'bgSurface',
            boxShadow: mapMode === 'wmts' ? 'sm' : 'none',
          })}
          onClick={() => setMapMode('wmts')}
          aria-pressed={mapMode === 'wmts'}
          type="button"
        >
          SeaMarks
        </button>
      </div>

      {mapMode === 'nautical' ? (
        <div
          className={css({
            position: 'absolute',
            left: '3',
            bottom: '16',
            maxW: '90%',
            pointerEvents: 'none',
            zIndex: 1,
            rounded: 'md',
            border: '1px solid',
            borderColor: 'borderSubtle',
            bg: 'var(--colors-bg-surface, white)',
            px: '2.5',
            py: '1.5',
            fontSize: 'xs',
            color: 'var(--colors-text-muted, #334155)',
            boxShadow: 'sm',
            opacity: 0.96,
          })}
        >
          {[
            baseLabel,
            zoom < NOAA_MIN_ZOOM ? '' : noaaLabel,
            'Not for navigation',
            noaaErrorCount > 0 ? `errors ${noaaErrorCount}` : '',
            lastNauticalError,
            zoom < CHART_DETAIL_MIN_ZOOM ? 'zoom in for chart detail' : '',
          ].filter(Boolean).join(' • ')}
        </div>
      ) : mapMode === 'wmts' ? (
        <div
          className={css({
            position: 'absolute',
            left: '3',
            bottom: '3',
            zIndex: 1,
            rounded: 'md',
            border: '1px solid',
            borderColor: 'borderSubtle',
            bg: 'bgSurface',
            px: '2.5',
            py: '1.5',
            fontSize: 'xs',
            color: 'textMuted',
            boxShadow: 'sm',
            opacity: 0.96,
          })}
        >
          Nautical Overlay • OpenSeaMap contributors
        </div>
      ) : null}

      <div
        aria-label="Club map"
        className={css({ w: 'full', h: 'full', bg: 'bgCanvas' })}
        ref={containerRef}
        role="region"
      />
    </div>
  )
}
