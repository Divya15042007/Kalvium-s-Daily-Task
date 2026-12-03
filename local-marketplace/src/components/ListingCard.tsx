import { useState } from 'react'
import { OrderStatus } from './OrderStatus'
import type { Listing } from '../types'

interface ListingCardProps {
  listing: Listing
  onAdvanceOrder: () => void
}

export function ListingCard({ listing, onAdvanceOrder }: ListingCardProps) {
  const [saved, setSaved] = useState(false)

  return (
    <article className="listing-card">
      <div className="listing-art" style={{ backgroundColor: listing.tone }}>
        <span className="listing-art-icon" aria-hidden="true">{listing.icon}</span>
        <button
          className={`save-button${saved ? ' is-saved' : ''}`}
          type="button"
          aria-label={saved ? `Remove ${listing.title} from saved items` : `Save ${listing.title}`}
          aria-pressed={saved}
          onClick={() => setSaved((current) => !current)}
        >
          {saved ? '♥' : '♡'}
        </button>
      </div>
      <div className="listing-info">
        <div className="listing-meta">
          <span>{listing.category}</span>
          <span><i className="condition-dot" />{listing.condition}</span>
        </div>
        <div className="listing-title-row">
          <h3>{listing.title}</h3>
          <span className="listing-price">${listing.price}</span>
        </div>
        <div className="seller-line">
          <span className="seller-avatar" aria-hidden="true">{listing.seller.charAt(0)}</span>
          <span>{listing.seller}</span>
          <span className="seller-location">{listing.neighborhood}</span>
        </div>
        <OrderStatus status={listing.orderStatus} onAdvance={onAdvanceOrder} />
      </div>
    </article>
  )
}
