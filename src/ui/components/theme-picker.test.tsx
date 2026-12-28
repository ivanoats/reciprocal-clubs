import { readFileSync } from 'node:fs'

import {
  themeOverrideAttr,
  themePreferenceAttr,
  themePreferenceControlName,
  themePreferenceStorageKey,
  themeResolvedAttr,
  themeTokens,
} from '@sustainablewebsites/verdant-design/theme'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'

import { ThemePicker } from './theme-picker'

const openPicker = () => {
  const { container } = render(
    <>
      <ThemePicker />
      <button type="button">Elsewhere</button>
    </>,
  )
  const details = container.querySelector('details') as HTMLDetailsElement
  details.open = true
  return details
}

afterEach(() => {
  cleanup()
})

describe('ThemePicker', () => {
  it('offers the three choices the theme script looks for, starting on System', () => {
    openPicker()

    const radios = screen.getAllByRole<HTMLInputElement>('radio')
    expect(radios.map((radio) => radio.value)).toEqual(['system', 'light', 'dark'])
    expect(radios.every((radio) => radio.name === 'theme-preference')).toBe(true)
    expect(screen.getByLabelText<HTMLInputElement>('System').checked).toBe(true)
  })

  it('stays open while someone uses it', () => {
    const details = openPicker()

    fireEvent.pointerDown(screen.getByLabelText('Dark'))
    fireEvent.focusIn(screen.getByLabelText('Dark'))

    expect(details.open).toBe(true)
  })

  it('closes on a press or focus outside it', () => {
    const details = openPicker()

    fireEvent.pointerDown(screen.getByRole('button', { name: 'Elsewhere' }))
    expect(details.open).toBe(false)

    details.open = true
    fireEvent.focusIn(screen.getByRole('button', { name: 'Elsewhere' }))
    expect(details.open).toBe(false)
  })

  it('closes on Escape and gives focus back to its button', () => {
    const details = openPicker()
    screen.getByLabelText('Dark').focus()

    fireEvent.keyDown(document, { key: 'Escape' })

    expect(details.open).toBe(false)
    expect(document.activeElement).toBe(details.querySelector('summary'))
  })
})

// The copy is ahead of the installed package until a Verdant release includes
// its cleanup, so compare the names and colors both sides rely on, not the text.
describe('the theme script in public/', () => {
  const script = readFileSync('public/verdant-theme-toggle.js', 'utf8')

  it.each([
    themePreferenceStorageKey,
    themePreferenceControlName,
    themePreferenceAttr,
    themeOverrideAttr,
    themeResolvedAttr,
    themeTokens['surface.100'].light,
    themeTokens['surface.100'].dark,
  ])('uses %s, like the installed Verdant package', (value) => {
    expect(script).toContain(`"${value}"`)
  })
})
