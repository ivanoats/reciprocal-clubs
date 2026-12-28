import { afterEach, describe, expect, it, vi } from 'vitest'
import { createNoaaProtocol, tileMask } from './noaa-tiles'

describe('NOAA display mask', () => {
  it.each([
    ['Victoria', -123.375, 48.422, 'outside'],
    ['Vancouver', -123.13, 49.295, 'outside'],
    ['Seattle', -122.4, 47.68, 'us'],
    ['Friday Harbor', -123.01, 48.54, 'us'],
    ['Point Roberts', -123.06, 48.98, 'us'],
    ['Sidney', -123.4, 48.65, 'outside'],
  ] as const)('classifies %s at harbor zoom', (_, lon, lat, result) => {
    const x = Math.floor((lon + 180) / 360 * 32768)
    const y = Math.floor((1 - Math.asinh(Math.tan(lat * Math.PI / 180)) / Math.PI) * 16384)
    expect(tileMask(15, x, y)).toBe(result)
  })

  it('clips a tile spanning the international boundary', () => {
    expect(tileMask(8, 40, 88)).toBeInstanceOf(Array)
  })
})

const readTile = vi.hoisted(() => vi.fn())
vi.mock('pmtiles', () => ({ Protocol: class { tile = readTile } }))

describe('NOAA archive requests', () => {
  const request = (coords: string) => createNoaaProtocol()(
    { url: 'pmtiles://https://example.org/chart.pmtiles/' + coords, type: 'image' },
    new AbortController(),
  )

  it('skips the archive in Vancouver and handles missing tiles with transparent PNGs', async () => {
    const outside = await request('13/1294/2803')
    expect(readTile).not.toHaveBeenCalled()
    readTile.mockResolvedValueOnce({ data: null })
    expect(await request('13/1310/2850')).toEqual(outside)
    expect(readTile).toHaveBeenCalledTimes(1)
  })

  it('passes US tiles through unchanged', async () => {
    const response = { data: new Uint8Array([1, 2, 3]) }
    readTile.mockResolvedValueOnce(response)
    expect(await request('13/1310/2850')).toEqual(response)
  })

  describe('at the border', () => {
    afterEach(() => vi.unstubAllGlobals())

    const stubCanvas = () => {
      const calls: string[] = []
      const points: Array<[number, number]> = []
      const image = { width: 256, height: 256, close: vi.fn() }
      const clipped = { clipped: true }
      vi.stubGlobal('createImageBitmap', vi.fn(async () => image))
      vi.stubGlobal('OffscreenCanvas', class {
        getContext = () => ({
          lineTo: (x: number, y: number) => points.push([x, y]),
          clip: () => calls.push('clip'),
          drawImage: () => calls.push('draw'),
        })
        transferToImageBitmap = () => clipped
      })
      return { calls, points, image, clipped }
    }

    it('clips the tile to the US side before drawing it', async () => {
      const { calls, points, image, clipped } = stubCanvas()
      readTile.mockResolvedValueOnce({ data: new Uint8Array([1]) })
      expect((await request('8/40/88')).data).toBe(clipped)
      expect(calls).toEqual(['clip', 'draw'])
      const mask = tileMask(8, 40, 88)
      expect(points).toEqual(Array.isArray(mask) ? mask.map((p) => [p.x * 256, p.y * 256]) : null)
      expect(image.close).toHaveBeenCalledOnce()
    })

    it('releases the image without drawing when the request is aborted', async () => {
      const { calls, image } = stubCanvas()
      readTile.mockResolvedValueOnce({ data: new Uint8Array([1]) })
      const controller = new AbortController()
      controller.abort()
      await expect(createNoaaProtocol()(
        { url: 'pmtiles://https://example.org/chart.pmtiles/8/40/88', type: 'image' }, controller,
      )).rejects.toThrow()
      expect(calls).toEqual([])
      expect(image.close).toHaveBeenCalledOnce()
    })
  })
})
