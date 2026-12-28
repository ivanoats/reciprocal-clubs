import { GetClubsUseCase } from '@/application/use-cases/get-clubs'
import { GeoJsonClubRepository } from '@/adapters/repositories/geojson-club-repository'
import { ClubExplorer } from '@/ui/components/club-explorer'
import { ClubFilters } from '@/ui/components/club-filters'
import { CompassIcon } from '@/ui/components/icons'
import { ThemePicker } from '@/ui/components/theme-picker'
import { countByRegion } from '@/domain/club'
import { css } from '../../styled-system/css'
import { container, stack } from '../../styled-system/patterns'

type HomePageProps = {
  searchParams: Promise<{ q?: string; region?: string; club?: string }>
}

export default async function HomePage({ searchParams }: HomePageProps) {
  const params = await searchParams
  const useCase = new GetClubsUseCase(new GeoJsonClubRepository())
  const clubs = await useCase.execute({
    query: params.q,
    region: params.region,
  })

  const allClubs = await useCase.execute()
  const regionCounts = countByRegion(allClubs)
  const regions = Object.keys(regionCounts).sort((a, b) => a.localeCompare(b))
  const selectedClubName = clubs.find((club) => club.name === params.club)?.name

  return (
    <div className={container({ maxWidth: '1280px', py: { base: '6', md: '8' } })}>
      <header className={stack({ gap: '2', mb: '6' })}>
        <div className={css({ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '3' })}>
          <h1
            className={css({
              display: 'flex',
              alignItems: 'center',
              gap: '3',
              fontSize: { base: 'displayMd', md: 'displayLg' },
              lineHeight: { base: 'displayMd', md: 'displayLg' },
              fontWeight: '700',
              letterSpacing: '-0.01em',
              textWrap: 'balance',
            })}
          >
            <span
              className={css({
                display: 'grid',
                placeItems: 'center',
                flexShrink: 0,
                boxSize: { base: '10', md: '12' },
                borderRadius: 'md',
                bg: 'accent',
                color: 'accent.ink',
              })}
            >
              <CompassIcon className={css({ boxSize: { base: '28px', md: '34px' } })} />
            </span>
            <span>STYC Reciprocal Clubs</span>
          </h1>
          <ThemePicker />
        </div>
        <p className={css({ color: 'ink.muted', maxW: '65ch' })}>
          {allClubs.length} yacht clubs with reciprocal privileges for Sloop Tavern Yacht Club members. Contact a club
          before you go to confirm what it offers.
        </p>
      </header>

      <main className={stack({ gap: '6' })}>
        <ClubFilters
          key={`${params.q ?? ''}|${params.region ?? ''}`}
          query={params.q}
          regions={regions}
          selectedRegion={params.region}
        />

        <ClubExplorer
          clubs={clubs}
          initialSelectedClubName={selectedClubName}
          regionCounts={regionCounts}
          totalClubs={allClubs.length}
        />
      </main>

      <footer
        className={css({
          mt: '12',
          pt: '4',
          borderTopWidth: '1px',
          borderColor: 'border',
          color: 'ink.muted',
          fontSize: 'bodySm',
          lineHeight: 'bodySm',
        })}
      >
        Club listings from <a href="https://yachtdestinations.org">yachtdestinations.org</a>. Something out of date?{' '}
        <a href="https://github.com/ivanoats/reciprocal-clubs/issues">Report a correction</a>.
      </footer>
    </div>
  )
}
