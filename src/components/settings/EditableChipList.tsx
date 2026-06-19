import { IconX } from '@tabler/icons-react'

interface EditableChipListProps {
  label: string
  items: string[]
  draft: string
  placeholder: string
  onDraftChange: (value: string) => void
  onAdd: () => void
  onRemove: (item: string) => void
}

export function EditableChipList({
  label,
  items,
  draft,
  placeholder,
  onDraftChange,
  onAdd,
  onRemove,
}: EditableChipListProps) {
  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Enter') {
      e.preventDefault()
      onAdd()
    }
  }

  return (
    <div>
      <span className="text-sm text-text-muted">{label}</span>
      <ul className="mt-2 flex flex-col gap-2">
        {items.map((item) => (
          <li
            key={item}
            className="flex items-center justify-between gap-2 rounded-tile border border-hairline bg-elevated px-3 py-2"
          >
            <span className="text-sm text-text-primary">{item}</span>
            <button
              type="button"
              onClick={() => onRemove(item)}
              className="flex h-7 w-7 items-center justify-center rounded-pill text-text-muted"
              aria-label={`Remove ${item}`}
            >
              <IconX size={16} stroke={1.75} />
            </button>
          </li>
        ))}
      </ul>
      <div className="mt-2 flex gap-2">
        <input
          type="text"
          value={draft}
          onChange={(e) => onDraftChange(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          className="min-w-0 flex-1 rounded-tile border border-hairline bg-elevated px-3 py-2.5 text-sm text-text-primary"
        />
        <button
          type="button"
          onClick={onAdd}
          className="shrink-0 rounded-tile bg-accent px-4 py-2.5 text-sm font-medium text-on-accent"
        >
          Add
        </button>
      </div>
    </div>
  )
}
