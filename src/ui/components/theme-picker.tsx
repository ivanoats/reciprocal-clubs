'use client'

import { useEffect, useRef } from 'react'
import { themePreferenceControlName } from '@sustainablewebsites/verdant-design/theme'

import { css, cx } from '../../../styled-system/css'
import { fieldCheck, fieldChoice } from '../../../styled-system/recipes'
import { ContrastIcon } from './icons'

const options = [
  { value: 'system', label: 'System' },
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' },
]

const pickerClass = css({
  position: 'relative',
  flexShrink: 0,
  // Above the map, which sticks to the top of the page at z-index 1.
  zIndex: '2',
  // Without the theme script the choices do nothing, so don't offer them.
  ':root:not([data-theme-preference]) &': { display: 'none' },
})

const buttonClass = css({
  display: 'grid',
  placeItems: 'center',
  boxSize: '44px',
  borderRadius: 'sm',
  color: 'accent',
  cursor: 'pointer',
  listStyle: 'none',
  '&::-webkit-details-marker': { display: 'none' },
  _hover: { bg: 'surface.200', color: 'accent.strong' },
  '[open] > &': { bg: 'surface.200', color: 'accent.strong' },
})

const panelClass = css({
  position: 'absolute',
  top: 'calc(100% + 8px)',
  right: '0',
  minW: '144px',
  px: '3',
  py: '2',
  borderWidth: '1px',
  borderColor: 'border.control',
  borderRadius: 'md',
  bg: 'surface.200',
})

// Verdant's theme script (public/verdant-theme-toggle.js, loaded in the layout)
// finds these radios by name, checks the saved choice and applies changes. This
// component only draws them and closes the panel.
export const ThemePicker = () => {
  const ref = useRef<HTMLDetailsElement>(null)

  useEffect(() => {
    const closeIfOutside = (event: Event) => {
      const picker = ref.current
      if (picker?.open && !picker.contains(event.target as Node)) picker.open = false
    }
    const closeOnEscape = (event: KeyboardEvent) => {
      const picker = ref.current
      if (event.key !== 'Escape' || !picker?.open) return
      const hadFocus = picker.contains(document.activeElement)
      picker.open = false
      if (hadFocus) picker.querySelector('summary')?.focus()
    }
    document.addEventListener('pointerdown', closeIfOutside)
    document.addEventListener('focusin', closeIfOutside)
    document.addEventListener('keydown', closeOnEscape)
    return () => {
      document.removeEventListener('pointerdown', closeIfOutside)
      document.removeEventListener('focusin', closeIfOutside)
      document.removeEventListener('keydown', closeOnEscape)
    }
  }, [])

  return (
    <details className={pickerClass} ref={ref}>
      <summary aria-label="Color theme" className={buttonClass} title="Color theme">
        <ContrastIcon className={css({ boxSize: '22px' })} />
      </summary>
      <fieldset className={panelClass}>
        <legend className={css({ px: '1', bg: 'surface.200', fontSize: 'label', lineHeight: 'label', fontWeight: '700' })}>
          Color theme
        </legend>
        {options.map(({ value, label }) => (
          <label className={cx(fieldChoice(), css({ whiteSpace: 'nowrap' }))} key={value}>
            <input
              className={fieldCheck()}
              defaultChecked={value === 'system'}
              name={themePreferenceControlName}
              type="radio"
              value={value}
            />
            {label}
          </label>
        ))}
      </fieldset>
    </details>
  )
}
