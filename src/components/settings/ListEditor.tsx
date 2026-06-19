import { IconX } from '@tabler/icons-react'
import { useState } from 'react'

interface ListEditorProps {
  label: string
  placeholder: string
  items: string[]
  onChange: (items: string[]) => void
}

export function ListEditor({ label, placeholder, items, onChange }: ListEditorProps) {
  const [draft, setDraft] = useState('')

  function addItem() {
    const next = draft.trim()
    if (!next) return
    if (items.some((item) => item.toLowerCase() === next.toLowerCase())) {
      setDraft('')
      return
    }
    onChange([...items, next])
    setDraft('')
  }

  function removeItem(index: number) {
    onChange(items.filter((_, i) => i !== index))
  }

  return (
    <div>
      <p className="text-sm font-medium text-text-primary">{label}</p>
      <div className="mt-2 flex gap-2">
        <input
          type="text"
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter') {
              event.preventDefault()
              addItem()
            }
          }}
          placeholder={placeholder}
          className="min-w-0 flex-1 rounded-tile border border-hairline bg-elevated px-3 py-2.5 text-sm text-text-primary outline-none focus:border-accent"
        />
        <button
          type="button"
          onClick={addItem}
          className="shrink-0 rounded-tile bg-accent px-4 py-2.5 text-sm font-medium text-on-accent"
        >
          Add
        </button>
      </div>
      {items.length > 0 && (
        <ul className="mt-3 flex flex-wrap gap-2">
          {items.map((item, index) => (
            <li
              key={`${item}-${index}`}
              className="flex items-center gap-1.5 rounded-pill bg-elevated px-3 py-1.5 text-sm text-text-primary"
            >
              <span>{item}</span>
              <button
                type="button"
                onClick={() => removeItem(index)}
                aria-label={`Remove ${item}`}
                className="text-text-muted"
              >
                <IconX size={14} stroke={2} />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
