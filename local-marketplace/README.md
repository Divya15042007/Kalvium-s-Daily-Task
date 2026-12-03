# Nearby — local marketplace

A responsive React + TypeScript marketplace view for seller listings, search, and a simple order lifecycle. Listings load from a small local demo service; no backend is required.

## Run it

Requires Node.js 20.19+ or 22.12+.

```powershell
npm install
npm run dev
npm test
npm run build
```

Use the search field to filter by item, seller, or category. Each card's demo order control moves through `Pending → Paid → Shipped → Delivered`. **Test error state** simulates a failed listing request; **Try again** reloads successfully.

## State and component decisions

`App` owns fetched listings, search text, loading/error state, and order status. Keeping those related values at the page level lets search filter the same data that order actions update. `SearchBar`, `ListingGrid`, `ListingCard`, `OrderStatus`, and `MarketplaceFeedback` are reusable presentational components; they receive props and callbacks rather than keeping duplicate copies of marketplace data.

The order flow is explicit and terminal: `Delivered` cannot advance further. Listings with no order begin at `Pending` when the demo action is selected. In a real app, a server would own this lifecycle and enforce legal transitions.

## Edge case demonstrated

Search for a seller or item that does not exist (for example `zzzz`). The view shows an empty-results message instead of a blank grid, and **Clear search** restores the listings. Whitespace-only searches are trimmed and treated as an empty query.

The failure button demonstrates the error panel/retry path. The default initial fetch shows loading skeletons first.
