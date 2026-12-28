import { act, cleanup, render, screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import type { Club } from '@/domain/club'
import { CHART_DETAIL_MIN_ZOOM, CLUB_LAYER_ID } from '@/ui/map-constants'

const mapInstances: MockMap[] = []
const popupContents: HTMLElement[] = []

class MockMap {
  handlers: Record<string, Array<(event?: unknown) => void>> = {}
  styleLoaded = true
  triggerRepaint = vi.fn()
  setStyle = vi.fn()
  addSource = vi.fn()
  addLayer = vi.fn()
  getSource = vi.fn()
  getLayer = vi.fn()
  fitBounds = vi.fn()
  remove = vi.fn()
  resize = vi.fn()
  addControl = vi.fn()
  layerHandlers: Record<string, (event: unknown) => void> = {}
  on = vi.fn((type: string, ...args: unknown[]) => {
    if (typeof args[0] === 'string') {
      this.layerHandlers[`${type}:${args[0]}`] = args[1] as (event: unknown) => void
      return
    }
    const handler = args[0] as (event?: unknown) => void
    ;(this.handlers[type] ??= []).push(handler)
  })
  off = vi.fn((type: string, handler: (event?: unknown) => void) => {
    this.handlers[type] = (this.handlers[type] ?? []).filter((candidate) => candidate !== handler)
  })
  once = vi.fn((type: string, handler: (event?: unknown) => void) => {
    const onceHandler = (event?: unknown) => {
      this.off(type, onceHandler)
      handler(event)
    }
    this.on(type, onceHandler)
  })
  getCanvas = vi.fn(() => ({ style: { cursor: '' } }))
  easeTo = vi.fn()
  getZoom = vi.fn(() => 8)
  isStyleLoaded = vi.fn(() => this.styleLoaded)
  queryRenderedFeatures = vi.fn(() => [])

  constructor(public options: unknown) {
    mapInstances.push(this)
  }

  emit(type: string, event?: unknown) {
    for (const handler of (this.handlers[type] ?? []).slice()) {
      handler(event)
    }
  }
}

vi.mock('maplibre-gl', () => {
  const addProtocol = vi.fn()
  const Popup = class {
    setLngLat() {
      return this
    }

    setDOMContent(content: HTMLElement) {
      popupContents.push(content)
      return this
    }

    addTo() {
      return this
    }
  }

  class Map {
    constructor(options: unknown) {
      return new MockMap(options)
    }
  }

  return {
    Map,
    NavigationControl: vi.fn(),
    Popup,
    addProtocol,
    setWorkerUrl: vi.fn(),
  }
})

vi.mock('pmtiles', () => ({
  Protocol: class {
    tile = vi.fn()
  },
}))

import { MapView } from './map-view'

const clubs: Club[] = [
  {
    name: 'Port Madison Yacht Club',
    region: 'Puget Sound North',
    distanceNm: 6,
    website: 'https://example.com',
    address: '8478 NE Hidden Cove Rd, Bainbridge Island, WA 98110',
    longitude: -122.523,
    latitude: 47.626,
  },
]

beforeEach(() => {
  mapInstances.length = 0
  vi.stubGlobal('fetch', vi.fn(() => new Promise(() => {})))
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe() {}

      disconnect() {}
    },
  )
})

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

describe('MapView nautical panning', () => {
  it('keeps the nautical chart layer alive when panning from Seattle toward Whidbey Island', async () => {
    render(<MapView clubs={clubs} />)

    await waitFor(() => expect(mapInstances).toHaveLength(1))
    const map = mapInstances[0]

    act(() => {
      map.emit('style.load')
      map.emit('load')
    })

    const setStyleCallsBeforePan = map.setStyle.mock.calls.length

    act(() => {
      map.emit('move')
    })

    expect(map.triggerRepaint).toHaveBeenCalledTimes(1)
    expect(map.setStyle.mock.calls.length).toBe(setStyleCallsBeforePan)
    expect(map.addSource).toHaveBeenCalledTimes(1)
    expect(map.addLayer).toHaveBeenCalled()
  })
})

describe('MapView zoom indicator', () => {
  it('shows "zoom in for chart detail" when zoom is below CHART_DETAIL_MIN_ZOOM', async () => {
    render(<MapView clubs={clubs} />)

    await waitFor(() => expect(mapInstances).toHaveLength(1))
    const map = mapInstances[0]
    map.getZoom.mockReturnValue(CHART_DETAIL_MIN_ZOOM - 1)

    act(() => {
      map.emit('zoom')
    })

    expect(screen.getByText(/zoom in for chart detail/)).toBeTruthy()
  })

  it('hides "zoom in for chart detail" when zoom meets CHART_DETAIL_MIN_ZOOM', async () => {
    render(<MapView clubs={clubs} />)

    await waitFor(() => expect(mapInstances).toHaveLength(1))
    const map = mapInstances[0]
    map.getZoom.mockReturnValue(CHART_DETAIL_MIN_ZOOM)

    act(() => {
      map.emit('zoom')
    })

    expect(screen.queryByText(/zoom in for chart detail/)).toBeNull()
  })
})

describe('MapView style swap', () => {
  it('swaps style when toggling map mode even if isStyleLoaded is false', async () => {
    const { getByRole } = render(<MapView clubs={clubs} />)

    await waitFor(() => expect(mapInstances).toHaveLength(1))
    const map = mapInstances[0]

    act(() => {
      map.emit('style.load')
      map.emit('load')
    })

    // Simulate tile loading state where isStyleLoaded would return false
    map.styleLoaded = false

    const standardButton = getByRole('button', { name: 'Standard' })
    act(() => {
      standardButton.click()
    })

    expect(map.setStyle).toHaveBeenCalled()
  })
})

const seamapResponse = () => new Response(JSON.stringify({
  version: 8, glyphs: 'fonts', sources: { seamap: { type: 'vector' } },
  layers: [{ id: 'sea', type: 'background' }],
}))

describe('Seamap loading', () => {
  it('selects a clicked club and shows its data as text, never as markup', () => {
    const onSelectClub = vi.fn()
    render(<MapView clubs={clubs} onSelectClub={onSelectClub} />)
    const map = mapInstances[0]
    act(() => map.emit('load'))

    const name = '<img src=x onerror=alert(1)>'
    act(() =>
      map.layerHandlers[`click:${CLUB_LAYER_ID}`]({
        features: [
          {
            geometry: { type: 'Point', coordinates: [-122.5, 47.6] },
            properties: { name, region: 'Puget Sound North', distance: '6 nm' },
          },
        ],
      }),
    )

    const popup = popupContents.at(-1)
    expect(popup?.querySelector('img')).toBeNull()
    expect(Array.from(popup?.children ?? [], (line) => line.textContent)).toEqual([name, 'Puget Sound North', '6 nm'])
    expect(onSelectClub).toHaveBeenCalledWith(name)
  })

  it('switches to Seamap and restores club layers above NOAA', async () => {
    vi.mocked(fetch).mockResolvedValue(seamapResponse())
    render(<MapView clubs={clubs} />)
    const map = mapInstances[0]
    await waitFor(() => expect(map.setStyle).toHaveBeenCalledTimes(1))
    expect(map.setStyle.mock.calls[0][0].layers.map(({ id }: { id: string }) => id))
      .toEqual(['sea', 'nautical-base-0'])
    act(() => map.emit('style.load'))
    expect(map.addLayer).toHaveBeenCalledWith(expect.objectContaining({ id: 'unclustered-club' }))
  })

  it('keeps OSM and NOAA when the style request fails', async () => {
    vi.mocked(fetch).mockResolvedValue(new Response(null, { status: 503 }))
    render(<MapView clubs={clubs} />)
    await screen.findByText(/Seamap unavailable/)
    const map = mapInstances[0]
    expect(map.setStyle).not.toHaveBeenCalled()
    expect(map.options).toMatchObject({ style: { sources: { osm: {}, 'noaa-0': {} } } })
    expect(fetch).toHaveBeenCalledTimes(1)
  })

  it('returns to OSM with club layers when MapLibre rejects the Seamap style', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    vi.mocked(fetch).mockResolvedValue(seamapResponse())
    render(<MapView clubs={clubs} />)
    const map = mapInstances[0]
    await waitFor(() => expect(map.setStyle).toHaveBeenCalledTimes(1))

    act(() => map.emit('error', { error: new Error('unknown property') }))

    await screen.findByText(/Seamap unavailable/)
    expect(map.setStyle).toHaveBeenCalledTimes(2)
    expect(map.setStyle.mock.calls[1][0].sources).toHaveProperty('osm')
    act(() => map.emit('style.load'))
    expect(map.addLayer).toHaveBeenCalledWith(expect.objectContaining({ id: 'unclustered-club' }))
    expect(fetch).toHaveBeenCalledTimes(1)
  })

  it('keeps Seamap when an error arrives after the style has loaded', async () => {
    vi.mocked(fetch).mockResolvedValue(seamapResponse())
    render(<MapView clubs={clubs} />)
    const map = mapInstances[0]
    await waitFor(() => expect(map.setStyle).toHaveBeenCalledTimes(1))
    act(() => map.emit('style.load'))
    act(() => map.emit('error', { error: new Error('tile failed') }))
    expect(map.setStyle).toHaveBeenCalledTimes(1)
    expect(screen.queryByText(/Seamap unavailable/)).toBeNull()
  })

  it.each([[9.4, false], [9.5, true]])('labels NOAA only where it is drawn (zoom %s)', (zoom, shown) => {
    render(<MapView clubs={clubs} />)
    const map = mapInstances[0]
    map.getZoom.mockReturnValue(zoom)
    act(() => map.emit('zoom'))
    expect(screen.queryByText(/NOAA \(US\)/) !== null).toBe(shown)
  })
})
