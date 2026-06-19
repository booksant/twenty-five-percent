import { StatTile } from '@/components/all-jobs/StatTile'

interface PeriodStatTilesProps {
  tiles: { label: string; value: string; valueClassName?: string }[]
}

export function PeriodStatTiles({ tiles }: PeriodStatTilesProps) {
  return (
    <section>
      <h2 className="mb-2 font-display text-base font-semibold text-text-primary">This period</h2>
      <div className="grid grid-cols-2 gap-grid-gap">
        {tiles.map((tile) => (
          <StatTile
            key={tile.label}
            label={tile.label}
            value={tile.value}
            valueClassName={tile.valueClassName}
          />
        ))}
      </div>
    </section>
  )
}
