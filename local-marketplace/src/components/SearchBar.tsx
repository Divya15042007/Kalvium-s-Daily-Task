interface SearchBarProps {
  value: string
  onChange: (value: string) => void
}

export function SearchBar({ value, onChange }: SearchBarProps) {
  return (
    <label className="search-wrap">
      <svg className="search-icon" viewBox="0 0 20 20" fill="none" aria-hidden="true">
        <circle cx="8.7" cy="8.7" r="5.6" stroke="currentColor" strokeWidth="1.5" />
        <path d="m13 13 4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
      <span className="visually-hidden">Search items, sellers, or neighborhoods</span>
      <input
        className="search-input"
        type="search"
        placeholder="Search finds, sellers, neighborhoods..."
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
      {value && (
        <button
          className="clear-search"
          type="button"
          aria-label="Clear search"
          onClick={() => onChange('')}
        >
          ×
        </button>
      )}
    </label>
  )
}
