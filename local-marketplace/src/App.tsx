import { useCallback, useEffect, useMemo, useState } from 'react'
import { ListingCard } from './components/ListingCard'
import { ListingGrid } from './components/ListingGrid'
import { MarketplaceFeedback } from './components/MarketplaceFeedback'
import { SearchBar } from './components/SearchBar'
import { loadListings } from './data/listings'
import { filterListings, nextOrderStatus } from './marketplace'
import type { Listing } from './types'
import './App.css'

function App() {
  const [listings, setListings] = useState<Listing[]>([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const refreshListings = useCallback(async (simulateError = false) => {
    setLoading(true)
    setError(null)
    try {
      setListings(await loadListings(simulateError))
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : 'Listings could not be loaded.',
      )
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    let active = true

    loadListings()
      .then((loadedListings) => {
        if (active) setListings(loadedListings)
      })
      .catch((requestError: unknown) => {
        if (active) {
          setError(
            requestError instanceof Error
              ? requestError.message
              : 'Listings could not be loaded.',
          )
        }
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  const visibleListings = useMemo(
    () => filterListings(listings, search),
    [listings, search],
  )

  function advanceOrder(listingId: string) {
    setListings((currentListings) =>
      currentListings.map((listing) =>
        listing.id === listingId
          ? { ...listing, orderStatus: nextOrderStatus(listing.orderStatus) }
          : listing,
      ),
    )
  }

  return (
    <div className="marketplace-shell">
      <header className="topbar">
        <a className="brand" href="#" aria-label="Nearby home">
          <span className="brand-mark" aria-hidden="true">n</span>
          <span>nearby</span>
        </a>
        <nav className="top-nav" aria-label="Main navigation">
          <a className="nav-active" href="#listings">Discover</a>
          <a href="#seller-note">For sellers</a>
        </nav>
        <button className="profile-button" type="button" aria-label="Your profile">
          <span className="profile-avatar">J</span>
          <span>Jamie</span>
          <span className="chevron" aria-hidden="true">⌄</span>
        </button>
      </header>

      <main>
        <section className="hero" aria-labelledby="hero-title">
          <div className="hero-copy">
            <p className="eyebrow"><span className="eyebrow-dot" /> GOOD FINDS, AROUND THE CORNER</p>
            <h1 id="hero-title">A little closer.<br /><span>A lot more you.</span></h1>
            <p className="hero-description">
              Discover pre-loved pieces from people in your neighborhood.
              Good for your space, and the place you call home.
            </p>
            <a className="hero-link" href="#listings">Explore local finds <span aria-hidden="true">↘</span></a>
          </div>
          <div className="hero-art" aria-hidden="true">
            <div className="sun-disc" />
            <div className="plant plant-one"><i /><i /><i /><i /><b /></div>
            <div className="plant plant-two"><i /><i /><i /><b /></div>
            <div className="art-caption"><span>MADE TO BE<br />LOVED AGAIN</span><span className="caption-star">✳</span></div>
          </div>
          <div className="hero-index"><span>01</span><span className="index-line" /><span>LOCAL FINDS</span></div>
        </section>

        <section className="listings-section" id="listings" aria-labelledby="listings-title">
          <div className="section-heading">
            <div>
              <p className="eyebrow section-eyebrow">THE GOOD STUFF NEAR YOU</p>
              <h2 id="listings-title">Seller listings <span className="heading-count">({listings.length})</span></h2>
            </div>
            <button
              className="demo-error-button"
              onClick={() => void refreshListings(true)}
              type="button"
              disabled={loading}
            >
              Test error state
            </button>
          </div>

          <div className="listing-toolbar">
            <SearchBar value={search} onChange={setSearch} />
            <div className="result-count" aria-live="polite">
              {!loading && !error && (
                <>{visibleListings.length} {visibleListings.length === 1 ? 'find' : 'finds'}</>
              )}
            </div>
          </div>

          {loading ? (
            <MarketplaceFeedback kind="loading" />
          ) : error ? (
            <MarketplaceFeedback
              kind="error"
              message={error}
              onRetry={() => void refreshListings()}
            />
          ) : visibleListings.length === 0 ? (
            <MarketplaceFeedback
              kind="empty"
              search={search}
              onClear={() => setSearch('')}
            />
          ) : (
            <ListingGrid>
              {visibleListings.map((listing) => (
                <ListingCard
                  key={listing.id}
                  listing={listing}
                  onAdvanceOrder={() => advanceOrder(listing.id)}
                />
              ))}
            </ListingGrid>
          )}
        </section>

        <section className="seller-note" id="seller-note">
          <div className="seller-note-icon" aria-hidden="true">↗</div>
          <div>
            <p className="eyebrow">HAVE SOMETHING GOOD?</p>
            <h2>Your next favorite thing is already nearby.</h2>
          </div>
          <a href="#listings">Browse finds <span aria-hidden="true">→</span></a>
        </section>
      </main>
      <footer className="footer">
        <a className="brand footer-brand" href="#">nearby</a>
        <span>Better things, closer to home.</span>
        <span>LOCAL GOODS · GOOD NEIGHBORS</span>
      </footer>
    </div>
  )
}

export default App
