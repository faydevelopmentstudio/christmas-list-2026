import { useEffect, useState } from 'react'
import {
  ArrowDownUp, ArrowDownWideNarrow, ArrowUpRight, ArrowUpWideNarrow, BadgeDollarSign, Check,
  ChevronDown, CircleHelp, Gift, Link2, Moon, Printer, Search, SlidersHorizontal,
  Snowflake, Sparkle, Sun, Wallet, X,
} from 'lucide-react'
import { useReducedMotion } from 'motion/react'
import {
  binProducts, hasVerifiedPrice, matchesSearch, money, pendingProducts, priceDate, pricedProducts,
  priceTierFor, priceTiers, productName, productPurchaseLabel, productPurchaseUrl, products, sumPrices,
} from './catalog'
import type { Product } from './catalog'
import { art, BurritoSection, Countdown, Hero, Snowfall, Wordmark } from './Festive'
import { ImagePreview, ProductCard } from './ProductCard'
import { usePreferences } from './preferences'

const total = sumPrices(pricedProducts)
const totalText = pricedProducts.length ? money.format(total) : 'Awaiting prices'
const priceCoverage = `${pricedProducts.length} of ${products.length} prices verified`
const priceDisclaimer = 'Prices may change. Displayed prices are in USD and exclude applicable taxes and shipping.'
const low = pricedProducts.at(0)
const high = pricedProducts.at(-1)
const categories = [...new Set(
  products
    .map(({ category }) => category)
    .filter((category): category is string => !!category),
)].sort()
const spotlightProduct = (() => {
  const product = products.find(({ id }) => id === 't-a-n-n-i-s-ai-mrk-1')
  if (!product) throw new Error('Gift spotlight product t-a-n-n-i-s-ai-mrk-1 is missing from the active catalog.')
  if (!hasVerifiedPrice(product)) throw new Error('Gift spotlight product t-a-n-n-i-s-ai-mrk-1 needs a verified price.')
  return product
})()
const sponsors = [
  { name: 'FAY DEVELOPMENT', image: `${art}sponsors/fay-development.png`, alt: 'Black hourglass logo with FAY DEVELOPMENT wordmark' },
  { name: 'Rylan Fay', image: `${art}sponsors/rylan-fay-rf.png`, alt: 'Black RF monogram' },
  { name: 'Arqyn', image: `${art}sponsors/arqyn.png`, alt: 'Teal-and-silver Arqyn logo' },
]

function Dashboard() {
  return (
    <dl className="site-width dashboard glass" aria-label="Wish list overview">
      <div className="stat">
        <dt><Gift size={16} /> Total items</dt>
        <dd className="stat-value">{products.length} <small>gifts</small></dd>
      </div>
      <div className="stat">
        <dt><Wallet size={16} /> Estimated total</dt>
        <dd><span className="stat-value">{totalText}</span><span className="stat-note">{priceCoverage}</span></dd>
      </div>
      <div className="stat">
        <dt><ArrowDownWideNarrow size={16} /> Lowest verified</dt>
        <dd>
          <span className="stat-value">{low ? money.format(low.priceUsd) : 'Pending'}</span>
          {low && <span className="stat-note">{productName(low)}</span>}
        </dd>
      </div>
      <div className="stat">
        <dt><ArrowUpWideNarrow size={16} /> Highest verified</dt>
        <dd>
          <span className="stat-value">{high ? money.format(high.priceUsd) : 'Pending'}</span>
          {high && <span className="stat-note">{productName(high)}</span>}
        </dd>
      </div>
      <Countdown />
    </dl>
  )
}

const ascending = pricedProducts.filter(({ id }) => id !== spotlightProduct.id)
const descending = [...ascending].reverse()

function PrintList({ selected, purchased }: { selected: string[]; purchased: string[] }) {
  return (
    <div className="print-list">
      <h1>My 2026 Christmas List</h1>
      <p>December 25, 2026 · {products.length} gifts</p>
      <table>
        <thead>
          <tr><th>Gift</th><th>Price</th><th>Checklist</th></tr>
        </thead>
        <tbody>
          {[spotlightProduct, ...ascending, ...pendingProducts].map((product) => {
            const verified = hasVerifiedPrice(product)
            return (
              <tr key={product.id}>
                <td>
                  <strong>{product.name ?? `Gift item · ${product.id}`}</strong>
                  {product.configuration && <small>{product.configuration}</small>}
                  <small>{productPurchaseUrl(product)}</small>
                </td>
                <td>
                  {verified ? money.format(product.priceUsd) : 'Unverified'}
                  {verified && <small>{priceDate.format(new Date(product.priceVerifiedOn))}</small>}
                </td>
                <td>{[selected.includes(product.id) && 'Selected', purchased.includes(product.id) && 'Bought'].filter(Boolean).join(', ') || '☐'}</td>
              </tr>
            )
          })}
        </tbody>
      </table>
      <p><strong>Estimated total</strong> {totalText} ({priceCoverage})</p>
      <small>{priceDisclaimer} Unverified prices are excluded from totals.</small>
    </div>
  )
}

function BinCard({ product }: { product: Product }) {
  return (
    <article className="bin-card">
      {product.image && (
        <div className="bin-card-media">
          <img
            src={product.image.src}
            alt={product.image.alt}
            width={720}
            height={520}
            loading="lazy"
            decoding="async"
            referrerPolicy="no-referrer"
          />
        </div>
      )}
      <div className="bin-card-copy">
        <h3>{productName(product)}</h3>
        {product.configuration && <p className="bin-card-configuration">{product.configuration}</p>}
        <p>{product.description}</p>
      </div>
    </article>
  )
}

export function App() {
  const { preferences, toggleGift, toggleTheme, toggleSnow } = usePreferences()
  const { theme, snow, selected, purchased } = preferences
  const reducedMotion = useReducedMotion()
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('all')
  const [range, setRange] = useState('all')
  const [sort, setSort] = useState<'low' | 'high'>('low')
  const [preview, setPreview] = useState<Product | null>(null)
  const [copyStatus, setCopyStatus] = useState<'idle' | 'copied' | 'manual'>('idle')

  useEffect(() => {
    if (copyStatus !== 'copied') return
    const timeout = window.setTimeout(() => setCopyStatus('idle'), 3600)
    return () => window.clearTimeout(timeout)
  }, [copyStatus])

  const siteUrl = new URL(import.meta.env.BASE_URL, window.location.origin).href

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(siteUrl)
      setCopyStatus('copied')
    } catch {
      setCopyStatus('manual')
    }
  }

  const sorted = [spotlightProduct, ...(sort === 'low' ? ascending : descending)]
  const visiblePriced = sorted.filter((product) =>
    (category === 'all' || product.category === category) &&
    (range === 'all' || range === priceTierFor(product.priceUsd).tone) &&
    matchesSearch(product, query),
  )

  const pending = range === 'all' || range === 'unverified'
    ? pendingProducts.filter((product) =>
      (category === 'all' || product.category === category) &&
      matchesSearch(product, query),
    )
    : []
  const visibleCount = visiblePriced.length + pending.length

  const selectedPriced = pricedProducts.filter(({ id }) => selected.includes(id))
  const selectedPending = selected.length - selectedPriced.length
  const selectedTotal = selectedPending && !selectedPriced.length
    ? 'Awaiting prices'
    : money.format(sumPrices(selectedPriced))

  function renderGift(product: Product) {
    return (
      <ProductCard
        key={product.id}
        product={product}
        selected={selected.includes(product.id)}
        purchased={purchased.includes(product.id)}
        toggle={toggleGift}
        onPreview={setPreview}
      />
    )
  }

  return (
    <>
      <PrintList selected={selected} purchased={purchased} />
      <div className="screen-site">
        <a href="#gifts" className="skip-link">Skip to the gift list</a>
        {snow && !reducedMotion && <Snowfall />}
        <header className="site-header">
          <div className="site-width header-content flex items-center justify-between">
            <a href="#top" className="brand">
              <span className="brand-mark"><Wordmark /></span>
              <span>Christmas <strong>2026</strong></span>
            </a>
            <nav aria-label="Main navigation" className="header-nav flex items-center">
              <a href="#gifts">Gift list</a>
              <a href="#burrito">Burrito request</a>
            </nav>
            <div className="appearance-controls flex items-center">
              <button
                className="button icon-button"
                type="button"
                aria-label="Snowfall"
                title={reducedMotion ? 'Snowfall paused by your reduced-motion preference' : 'Toggle snowfall'}
                aria-pressed={snow && !reducedMotion}
                disabled={!!reducedMotion}
                onClick={toggleSnow}
              >
                <Snowflake size={18} />
              </button>
              <button
                className="button icon-button"
                type="button"
                aria-label="Light mode"
                title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
                aria-pressed={theme === 'light'}
                onClick={toggleTheme}
              >
                {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
              </button>
            </div>
          </div>
        </header>

        <main>
          <Hero><Dashboard /></Hero>

          <section className="gift-spotlight-section site-width" aria-labelledby="gift-spotlight-title">
            <div className="gift-spotlight glass">
              {spotlightProduct.image && (
                <div className="gift-spotlight-media">
                  <img
                    src={spotlightProduct.image.src}
                    alt={spotlightProduct.image.alt}
                    width={720}
                    height={520}
                    loading="lazy"
                    decoding="async"
                    referrerPolicy="no-referrer"
                  />
                </div>
              )}
              <div className="gift-spotlight-copy">
                <p className="gift-spotlight-label"><Sparkle size={15} /> Gift Spotlight</p>
                <h2 id="gift-spotlight-title">{productName(spotlightProduct)}</h2>
                <p className="gift-spotlight-description">{spotlightProduct.description}</p>
                <div className="gift-spotlight-footer">
                  <strong className="gift-spotlight-price">
                    {hasVerifiedPrice(spotlightProduct) ? money.format(spotlightProduct.priceUsd) : 'Price unverified'}
                  </strong>
                  <a className="button gift-spotlight-button" href={productPurchaseUrl(spotlightProduct)} target="_blank" rel="noopener noreferrer">
                    {productPurchaseLabel(spotlightProduct)} <span className="sr-only">for {productName(spotlightProduct)}</span><ArrowUpRight size={17} />
                  </a>
                </div>
              </div>
            </div>
          </section>

          <div className="catalog-layout site-width">
            <section className="catalog-section" id="gifts" aria-labelledby="catalog-title" tabIndex={-1}>
            <div className="catalog-heading">
              <div>
                <div className="section-mark" aria-hidden="true"><Sparkle size={17} /></div>
                <h2 id="catalog-title">The Gift List</h2>
                <p>Select gifts to build a subtotal and check them off as you shop.</p>
              </div>
              <div className="catalog-actions">
                <button className="button button-quiet" type="button" onClick={copyLink}>
                  {copyStatus === 'copied' ? <Check size={16} /> : <Link2 size={17} />}
                  Copy website link
                </button>
                <button className="button button-quiet" type="button" onClick={() => window.print()}>
                  <Printer size={17} /> Print list
                </button>
                <span className="sr-only" role="status">{copyStatus === 'copied' && 'Website link copied.'}</span>
              </div>
            </div>
            {copyStatus === 'manual' && (
              <div className="copy-fallback glass">
                <label htmlFor="manual-link">Copy this website link</label>
                <input id="manual-link" value={siteUrl} readOnly autoFocus onFocus={(event) => event.currentTarget.select()} />
                <button className="button icon-button" type="button" aria-label="Dismiss copy link" onClick={() => setCopyStatus('idle')}>
                  <X size={16} />
                </button>
              </div>
            )}

            <div className="toolbar">
              <div className="search-field">
                <Search size={19} aria-hidden="true" />
                <input type="search" aria-label="Search gifts" placeholder="Search gifts…" value={query} onChange={(event) => setQuery(event.target.value)} />
              </div>
              <label className="select-field">
                <Gift size={17} aria-hidden="true" />
                <span className="sr-only">Gift category</span>
                <select value={category} onChange={(event) => setCategory(event.target.value)}>
                  <option value="all">All categories</option>
                  {categories.map((item) => <option key={item} value={item}>{item}</option>)}
                </select>
                <ChevronDown className="select-arrow" size={16} aria-hidden="true" />
              </label>
              <label className="select-field">
                <SlidersHorizontal size={17} aria-hidden="true" />
                <span className="sr-only">Price range</span>
                <select value={range} onChange={(event) => setRange(event.target.value)}>
                  <option value="all">All price ranges</option>
                  {priceTiers.map((tier) => <option key={tier.tone} value={tier.tone}>{tier.hint}</option>)}
                  <option value="unverified">Unverified prices</option>
                </select>
                <ChevronDown className="select-arrow" size={16} aria-hidden="true" />
              </label>
              <label className="select-field">
                <ArrowDownUp size={17} aria-hidden="true" />
                <span className="sr-only">Sort gifts</span>
                <select value={sort} onChange={(event) => setSort(event.target.value === 'high' ? 'high' : 'low')}>
                  <option value="low">Price: Low to high</option>
                  <option value="high">Price: High to low</option>
                </select>
                <ChevronDown className="select-arrow" size={16} aria-hidden="true" />
              </label>
            </div>
            <div className="selection-bar glass">
              <div className="selection-price">
                <div className="selection-icon" aria-hidden="true"><BadgeDollarSign size={21} /></div>
                <div className="selection-info" role="status">
                  <span>Selected gifts subtotal</span>
                  <strong>{selectedTotal}</strong>
                  <small>
                    {selected.length} selected{selectedPending > 0 && ` · ${selectedPending} without a price`}
                  </small>
                </div>
              </div>
              <p className="purchase-count"><Check size={16} /> {purchased.length} of {products.length} purchased</p>
            </div>

            <p className="result-count" role="status">Showing {visibleCount} of {products.length} gifts</p>
            {visiblePriced.length > 0 && (
              <section className="gift-group" aria-labelledby="verified-title" data-tier="verified">
                <div className="group-heading">
                  <span className="tier-icon" aria-hidden="true"><Gift size={17} /></span>
                  <h3 id="verified-title">Gifts with verified prices</h3>
                </div>
                <div className="gift-grid">{visiblePriced.map(renderGift)}</div>
              </section>
            )}
            {pending.length > 0 && (
              <section className="gift-group" aria-labelledby="pending-title" data-tier="pending">
                <div className="group-heading">
                  <span className="tier-icon" aria-hidden="true"><CircleHelp size={17} /></span>
                  <h3 id="pending-title">Prices to confirm</h3>
                  <span className="tier-hint">{pending.length} unverified</span>
                </div>
                <div className="gift-grid">{pending.map(renderGift)}</div>
              </section>
            )}
            {visibleCount === 0 && (
              <div className="empty-state glass">
                <Search size={24} aria-hidden="true" />
                <h3>No gifts match</h3>
                <p>Try a different search, category, or price range.</p>
                <button className="button button-quiet" type="button" onClick={() => { setQuery(''); setCategory('all'); setRange('all') }}>
                  Reset filters
                </button>
              </div>
            )}
            <p className="disclaimer">
              <CircleHelp size={16} aria-hidden="true" />
              <span>{priceDisclaimer} Totals include verified prices only. Selections and purchases are saved in this browser.</span>
            </p>
          </section>
          <aside className="sponsor-sidebar" aria-labelledby="sponsors-title">
            <h2 id="sponsors-title">Sponsors</h2>
            <ul>
              {sponsors.map(({ name, image, alt }) => (
                <li className="sponsor-card glass" key={name}>
                  <div className="sponsor-logo">
                    <img src={image} alt={alt} loading="lazy" decoding="async" />
                  </div>
                  <p>{name}</p>
                </li>
              ))}
            </ul>
          </aside>
          </div>
          {binProducts.length > 0 && (
            <section className="bin-section site-width" aria-labelledby="bin-title">
              <h2 id="bin-title">Bin</h2>
              <div className="bin-grid">
                {binProducts.map((product) => <BinCard key={product.id} product={product} />)}
              </div>
            </section>
          )}
          <BurritoSection />
        </main>
        {preview?.image && <ImagePreview image={preview.image} onClose={() => setPreview(null)} />}
      </div>
    </>
  )
}
