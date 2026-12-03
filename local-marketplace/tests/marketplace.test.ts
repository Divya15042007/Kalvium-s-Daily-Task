import { describe, expect, it } from 'vitest'
import { filterListings, nextOrderStatus, orderActionLabel } from '../src/marketplace'
import type { Listing } from '../src/types'

const listings: Listing[] = [
  {
    id: 'lamp',
    title: 'Reading lamp',
    category: 'Home decor',
    seller: 'Maya Chen',
    neighborhood: 'Greenpoint',
    condition: 'Good',
    price: 45,
    icon: 'lamp',
    tone: 'cream',
    orderStatus: 'pending',
  },
  {
    id: 'table',
    title: 'Oak table',
    category: 'Furniture',
    seller: 'Leo James',
    neighborhood: 'Clinton Hill',
    condition: 'Like new',
    price: 70,
    icon: 'table',
    tone: 'tan',
    orderStatus: 'delivered',
  },
]

describe('marketplace helpers', () => {
  it('trims whitespace and searches seller, category, and neighborhood as well as title', () => {
    expect(filterListings(listings, '  MAYA ')).toEqual([listings[0]])
    expect(filterListings(listings, '   ')).toEqual(listings)
    expect(filterListings(listings, 'zzzz')).toEqual([])
  })

  it('advances orders one step and keeps Delivered terminal', () => {
    expect(nextOrderStatus(null)).toBe('pending')
    expect(nextOrderStatus('pending')).toBe('paid')
    expect(nextOrderStatus('paid')).toBe('shipped')
    expect(nextOrderStatus('shipped')).toBe('delivered')
    expect(nextOrderStatus('delivered')).toBeNull()
    expect(orderActionLabel('delivered')).toBe('Order complete')
  })
})
