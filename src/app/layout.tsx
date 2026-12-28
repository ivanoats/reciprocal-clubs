import type { Metadata } from 'next'
import { themeTokens } from '@sustainablewebsites/verdant-design/theme'

import './globals.css'
import 'maplibre-gl/dist/maplibre-gl.css'

export const metadata: Metadata = {
  title: 'STYC Reciprocal Clubs',
  description: 'Map and directory of the yacht clubs with reciprocal privileges for Sloop Tavern Yacht Club members',
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    // The theme script sets attributes on <html> before React loads.
    <html lang="en" suppressHydrationWarning>
      <head>
        {/* Here rather than in the viewport export, which Next.js renders again on
            each navigation, undoing the theme script's changes. */}
        <meta content={themeTokens['surface.100'].light} media="(prefers-color-scheme: light)" name="theme-color" />
        <meta content={themeTokens['surface.100'].dark} media="(prefers-color-scheme: dark)" name="theme-color" />
        {/* Blocks on purpose: it applies a saved theme before the first paint. */}
        {/* eslint-disable-next-line @next/next/no-sync-scripts */}
        <script src="/verdant-theme-toggle.js" />
      </head>
      <body>{children}</body>
    </html>
  )
}
