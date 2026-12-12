import data from './products.json'

export interface Source {
  label: string
  url: string
}

export interface Product {
  id: string
  list?: string
  amazonUrl?: string
  purchaseUrl?: string
  purchaseLabel?: string
  name: string | null
  brand: string | null
  description: string | null
  category: string | null
  configuration: string | null
  specs: { label: string; value: string }[]
  image: { src: string; alt: string; source: Source } | null
  priceUsd: number | null
  priceVerifiedOn: string | null
  priceSource: Source | null
  detailsSource: Source | null
}

type PricedProduct = Product & {
  priceUsd: number
  priceVerifiedOn: string
  priceSource: Source
}

export const allProducts: readonly Product[] = data
export const products = allProducts.filter(({ list }) => list !== 'bin')
export const binProducts = allProducts.filter(({ list }) => list === 'bin')

export function getActiveProducts(restoredIds: readonly string[]) {
  const restored = new Set(restoredIds)
  return allProducts.filter(({ id, list }) => list !== 'bin' || restored.has(id))
}

export function getBinProducts(restoredIds: readonly string[]) {
  const restored = new Set(restoredIds)
  return allProducts.filter(({ id, list }) => list === 'bin' && !restored.has(id))
}
export const priceTiers = [
  { name: 'Stocking Stuffers', hint: 'Under $25', upper: 25, tone: 'sage' },
  { name: 'Affordable Gifts', hint: '$25 to under $75', upper: 75, tone: 'gold' },
  { name: 'Mid-Range Gifts', hint: '$75 to under $150', upper: 150, tone: 'rose' },
  { name: 'Premium Gifts', hint: '$150 and up', upper: Infinity, tone: 'amber' },
] as const

export const money = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' })
export const priceDate = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  year: 'numeric',
  timeZone: 'UTC',
})

export function hasVerifiedPrice(product: Product): product is PricedProduct {
  return (
    product.priceUsd !== null &&
    Number.isFinite(product.priceUsd) &&
    product.priceUsd >= 0 &&
    !!product.priceVerifiedOn &&
    !!product.priceSource
  )
}

export const pricedProducts = products
  .filter(hasVerifiedPrice)
  .sort((a, b) => a.priceUsd - b.priceUsd)
export const pendingProducts = products.filter((product) => !hasVerifiedPrice(product))

export function priceTierFor(price: number) {
  return priceTiers.find((tier) => price < tier.upper) ?? priceTiers[priceTiers.length - 1]
}

export function sumPrices(items: readonly PricedProduct[]) {
  return items.reduce((total, item) => total + Math.round(item.priceUsd * 100), 0) / 100
}

export function productName(product: Product) {
  return product.name ?? 'Gift item'
}

export function productPurchaseUrl(product: Product) {
  const url = product.purchaseUrl ?? product.amazonUrl
  if (!url) throw new Error(`Gift ${product.id} is missing its purchase URL.`)
  return url
}

export function productPurchaseLabel(product: Product) {
  return product.purchaseLabel ?? 'View on Amazon'
}

export function matchesSearch(product: Product, query: string) {
  const searchable = [
    productName(product),
    product.id,
    product.brand,
    product.category,
    product.configuration,
    product.description,
    ...product.specs.map(({ value }) => value),
  ].join(' ').toLowerCase()

  return query.toLowerCase().trim().split(/\s+/).every((word) => searchable.includes(word))
}
