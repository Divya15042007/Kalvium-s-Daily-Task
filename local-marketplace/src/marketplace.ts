import type { Listing, OrderStatus } from './types'

const orderFlow: OrderStatus[] = ['pending', 'paid', 'shipped', 'delivered']

export function filterListings(listings: Listing[], search: string): Listing[] {
  const query = search.trim().toLocaleLowerCase()
  if (!query) return listings

  return listings.filter((listing) =>
    [listing.title, listing.category, listing.seller, listing.neighborhood]
      .some((value) => value.toLocaleLowerCase().includes(query)),
  )
}

export function nextOrderStatus(status: OrderStatus | null): OrderStatus | null {
  if (status === null) return orderFlow[0]
  const index = orderFlow.indexOf(status)
  return index < 0 || index === orderFlow.length - 1 ? null : orderFlow[index + 1]
}

export function orderActionLabel(status: OrderStatus | null): string {
  if (status === null) return 'Start demo order'
  const nextStatus = nextOrderStatus(status)
  return nextStatus ? `Mark ${nextStatus}` : 'Order complete'
}
