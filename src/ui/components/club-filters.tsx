'use client'

import Link from 'next/link'

import { css } from '../../../styled-system/css'
import { stack } from '../../../styled-system/patterns'
import { button, fieldInput } from '../../../styled-system/recipes'
import { SearchIcon } from './icons'

type ClubFiltersProps = {
  selectedRegion?: string
  query?: string
  regions: string[]
}

const labelClass = css({ fontSize: 'label', lineHeight: 'label', fontWeight: '600' })

export const ClubFilters = ({ selectedRegion, query, regions }: ClubFiltersProps) => {
  const isFiltered = Boolean(query?.trim() || selectedRegion)

  return (
    <form
      className={css({
        display: 'grid',
        gap: '3',
        alignItems: 'end',
        gridTemplateColumns: {
          base: 'minmax(0, 1fr) auto',
          md: isFiltered ? 'minmax(0, 1fr) 260px auto auto' : 'minmax(0, 1fr) 260px auto',
        },
      })}
      action="/"
      method="get"
      role="search"
    >
      <div className={stack({ gap: '1', gridColumn: { base: '1 / -1', md: 'auto' } })}>
        <label className={labelClass} htmlFor="club-search">
          Search
        </label>
        <div className={css({ position: 'relative' })}>
          <SearchIcon
            className={css({
              position: 'absolute',
              left: '3',
              top: '50%',
              translate: '0 -50%',
              color: 'ink.muted',
              pointerEvents: 'none',
            })}
          />
          <input
            className={`${fieldInput()} ${css({ pl: '38px' })}`}
            defaultValue={query}
            enterKeyHint="search"
            id="club-search"
            name="q"
            placeholder="Search by club, region, or address"
            type="search"
          />
        </div>
      </div>
      <div className={stack({ gap: '1' })}>
        <label className={labelClass} htmlFor="club-region">
          Region
        </label>
        <select
          className={fieldInput()}
          defaultValue={selectedRegion ?? ''}
          id="club-region"
          name="region"
          onChange={(e) => e.target.form?.requestSubmit()}
        >
          <option value="">All regions</option>
          {regions.map((region) => (
            <option key={region} value={region}>
              {region}
            </option>
          ))}
        </select>
      </div>
      <button className={button({ variant: 'primary' })} type="submit">
        Search
      </button>
      {isFiltered ? (
        <Link
          className={`${button({ variant: 'secondary' })} ${css({ gridColumn: { base: '1 / -1', md: 'auto' } })}`}
          href="/"
        >
          Clear filters
        </Link>
      ) : null}
    </form>
  )
}
