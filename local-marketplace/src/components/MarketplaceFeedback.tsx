interface MarketplaceFeedbackProps {
  kind: 'loading' | 'empty' | 'error'
  search?: string
  message?: string
  onRetry?: () => void
  onClear?: () => void
}

export function MarketplaceFeedback({
  kind,
  search = '',
  message,
  onRetry,
  onClear,
}: MarketplaceFeedbackProps) {
  if (kind === 'loading') {
    return (
      <div className="loading-grid" role="status" aria-label="Loading listings">
        {[0, 1, 2].map((item) => (
          <div className="loading-card" key={item} aria-hidden="true">
            <div className="skeleton skeleton-image" />
            <div className="skeleton skeleton-line medium" />
            <div className="skeleton skeleton-line" />
            <div className="skeleton skeleton-line short" />
          </div>
        ))}
      </div>
    )
  }

  const isError = kind === 'error'

  return (
    <section className="feedback-panel" aria-live="polite">
      <span className="feedback-symbol" aria-hidden="true">{isError ? '↻' : '⌕'}</span>
      <h3>{isError ? 'We lost our way for a moment' : 'No finds just yet'}</h3>
      <p>
        {isError
          ? message
          : search.trim()
            ? `Nothing matched “${search.trim()}”. Try another item, seller, or neighborhood.`
            : 'There are no listings nearby right now. Check back soon.'}
      </p>
      {isError ? (
        <button className="feedback-action" type="button" onClick={onRetry}>Try again</button>
      ) : search.trim() ? (
        <button className="feedback-action" type="button" onClick={onClear}>Clear search</button>
      ) : null}
    </section>
  )
}
