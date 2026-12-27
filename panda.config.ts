import { defineConfig } from '@pandacss/dev'
import { verdantPreset } from '@sustainablewebsites/verdant-design'
import { themeTokens } from '@sustainablewebsites/verdant-design/theme'

export default defineConfig({
  include: ['./src/**/*.{js,jsx,ts,tsx}'],
  exclude: ['./src/**/*.test.{js,jsx,ts,tsx}'],
  outdir: 'styled-system',
  jsxFramework: 'react',
  presets: ['@pandacss/preset-base', '@pandacss/preset-panda', verdantPreset],
  theme: {
    extend: {
      semanticTokens: {
        colors: {
          // Names the map component used before Verdant. They point at Verdant's
          // tokens, so prefer surface.*, ink.* and border in new code.
          bgCanvas: { value: '{colors.surface.100}' },
          bgSurface: { value: '{colors.surface.200}' },
          textPrimary: { value: '{colors.ink}' },
          textMuted: { value: '{colors.ink.muted}' },
          borderSubtle: { value: '{colors.border}' },
        },
      },
    },
  },
  // MapLibre's stylesheet is not in a cascade layer, so it beats Panda's layers
  // unless these are marked important. Without them, dark mode puts light text
  // on MapLibre's fixed white panels.
  globalCss: {
    '.maplibregl-popup-content': {
      bg: 'surface.200 !important',
      color: 'ink',
      fontSize: 'bodySm',
      lineHeight: 'bodySm',
      borderRadius: 'md !important',
      p: '12px 36px 12px 12px !important',
    },
    '.maplibregl-popup-close-button': { w: '32px', h: '32px', fontSize: 'body' },
    '.maplibregl-popup-anchor-top .maplibregl-popup-tip, .maplibregl-popup-anchor-top-left .maplibregl-popup-tip, .maplibregl-popup-anchor-top-right .maplibregl-popup-tip':
      { borderBottomColor: 'surface.200 !important' },
    '.maplibregl-popup-anchor-bottom .maplibregl-popup-tip, .maplibregl-popup-anchor-bottom-left .maplibregl-popup-tip, .maplibregl-popup-anchor-bottom-right .maplibregl-popup-tip':
      { borderTopColor: 'surface.200 !important' },
    '.maplibregl-popup-anchor-left .maplibregl-popup-tip': { borderRightColor: 'surface.200 !important' },
    '.maplibregl-popup-anchor-right .maplibregl-popup-tip': { borderLeftColor: 'surface.200 !important' },
    // Attribution and zoom buttons keep MapLibre's light panel in both themes,
    // because their icons are fixed dark images.
    '.maplibregl-ctrl-attrib': { color: themeTokens.ink.light },
    '.maplibregl-ctrl-group button': { w: '44px !important', h: '44px !important' },
  },
  preflight: true,
})
