import type { ReactNode } from 'react'

interface ListingGridProps {
  children: ReactNode
}

export function ListingGrid({ children }: ListingGridProps) {
  return <div className="listing-grid">{children}</div>
}
