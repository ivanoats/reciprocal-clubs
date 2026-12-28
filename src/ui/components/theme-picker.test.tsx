import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'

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

describe('the theme script in public/', () => {
  it('is the one from the installed Verdant package', () => {
    const packaged = createRequire(import.meta.url).resolve('@sustainablewebsites/verdant-design/theme-toggle.js')

    expect(
      readFileSync('public/verdant-theme-toggle.js', 'utf8'),
      'Copy src/theme-toggle.js from the package over public/verdant-theme-toggle.js',
    ).toBe(readFileSync(packaged, 'utf8'))
  })
})
