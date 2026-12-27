import type { Metadata, Viewport } from 'next'
import { themeTokens } from '@sustainablewebsites/verdant-design/theme'

import './globals.css'
import 'maplibre-gl/dist/maplibre-gl.css'

export const metadata: Metadata = {
  title: 'STYC Reciprocal Clubs',
  description: 'Map and directory of the yacht clubs with reciprocal privileges for Sloop Tavern Yacht Club members',
}

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: themeTokens['surface.100'].light },
    { media: '(prefers-color-scheme: dark)', color: themeTokens['surface.100'].dark },
  ],
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
