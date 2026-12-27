import type { AddProtocolAction } from 'maplibre-gl'
import { Protocol } from 'pmtiles'

// IBC digital boundary v1.3, section 26, simplified to 0.00005 degrees.
// https://www.internationalboundarycommission.org/en/maps-coordinates/coordinates.php
// Extend the endpoints across the PNW archive and close on the US side.
// This is a display mask, not a jurisdictional or navigational boundary.
const usMask = [
  [-131, 45], [-115, 45], [-115, 49],
  [-123.0907, 49.002058],
  [-123.19966, 49.002123],
  [-123.32224, 49.002072],
  [-123.248839, 48.962283],
  [-123.165095, 48.916753],
  [-123.091944, 48.876864],
  [-123.008485, 48.831219],
  [-123.008485, 48.767098],
  [-123.132099, 48.732359],
  [-123.267878, 48.693994],
  [-123.218928, 48.54871],
  [-123.159874, 48.453508],
  [-123.11514, 48.42283],
  [-123.17837, 48.357096],
  [-123.248435, 48.284016],
  [-123.388545, 48.25567],
  [-123.541216, 48.224553],
  [-123.679063, 48.239997],
  [-123.845467, 48.268455],
  [-124.012056, 48.296671],
  [-124.19649, 48.347987],
  [-124.368962, 48.395614],
  [-124.55411, 48.446356],
  [-124.727247, 48.493445],
  [-131, 48.493445], [-131, 45],
].map(([lon, lat]) => ({
  x: (lon + 180) / 360,
  y: (1 - Math.asinh(Math.tan(lat * Math.PI / 180)) / Math.PI) / 2,
}))

export const tileMask = (z: number, x: number, y: number) => {
  const scale = 2 ** z
  const points = usMask.map(p => ({ x: p.x * scale - x, y: p.y * scale - y }))
  let inside = false
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1]
    const b = points[i]
    // A segment might cross this tile. Only these tiles need canvas clipping.
    if (Math.max(a.x, b.x) >= 0 && Math.min(a.x, b.x) <= 1 &&
        Math.max(a.y, b.y) >= 0 && Math.min(a.y, b.y) <= 1) return points

    // Count boundary crossings along a ray east from the tile's NW corner.
    if ((a.y > 0) !== (b.y > 0) && a.x - a.y * (b.x - a.x) / (b.y - a.y) > 0) {
      inside = !inside
    }
  }
  return inside ? 'us' : 'outside'
}

// MapLibre's image queue needs a decodable image even when a tile is absent.
const emptyTile = Uint8Array.from(atob(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAAC0lEQVQI12NgAAIAAAUAAeImBZsAAAAASUVORK5CYII='
), c => c.codePointAt(0) ?? 0)

export const createNoaaProtocol = (): AddProtocolAction => {
  const protocol = new Protocol()
  return async (params, controller) => {
    const coords = params.url.match(/\/(\d+)\/(\d+)\/(\d+)$/)
    if (!coords || params.type === 'json') return protocol.tile(params, controller)
    const mask = tileMask(+coords[1], +coords[2], +coords[3])
    if (mask === 'outside') return { data: emptyTile.slice() }

    const response = await protocol.tile(params, controller)
    if (!response.data) return { data: emptyTile.slice() }
    const data = response.data as Uint8Array<ArrayBuffer>
    if (mask === 'us') return { ...response, data }

    const image = await createImageBitmap(new Blob([data]))
    try {
      controller.signal.throwIfAborted()
      const canvas = new OffscreenCanvas(image.width, image.height)
      const ctx = canvas.getContext('2d')
      if (!ctx) throw new Error('Cannot clip NOAA tile')
      for (const p of mask) ctx.lineTo(p.x * image.width, p.y * image.height)
      ctx.clip()
      ctx.drawImage(image, 0, 0)
      return { ...response, data: canvas.transferToImageBitmap() }
    } finally {
      image.close()
    }
  }
}
