interface StatTileProps {
  label: string
  value: string
  valueClassName?: string
}

export function StatTile({ label, value, valueClassName }: StatTileProps) {
  return (
    <div className="rounded-tile bg-elevated p-tile-pad">
      <p className="text-[10.5px] text-text-muted">{label}</p>
      <p
        className={[
          'mt-0.5 font-numeric text-lg font-semibold leading-tight',
          valueClassName ?? 'text-text-primary',
        ].join(' ')}
      >
        {value}
      </p>
    </div>
  )
}
