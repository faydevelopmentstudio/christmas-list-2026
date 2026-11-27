import { useEffect, useState } from 'react'
import { products } from './catalog'

const storageKey = 'christmas-list-2026:preferences'
const productIds = new Set(products.map(({ id }) => id))

interface Preferences {
  theme: 'dark' | 'light'
  snow: boolean
  selected: string[]
  purchased: string[]
}

const purchasedHdmiCableId = 'B07TDH11BJ'
const defaults: Preferences = { theme: 'dark', snow: true, selected: [], purchased: [purchasedHdmiCableId] }

function readProductIds(value: unknown): string[] {
  if (!Array.isArray(value)) return []
  return [...new Set(value.filter((id): id is string => typeof id === 'string' && productIds.has(id)))]
}

function readPreferences(): Preferences {
  try {
    const value = JSON.parse(localStorage.getItem(storageKey) ?? 'null')
    if (!value || typeof value !== 'object') return defaults

    return {
      theme: value.theme === 'light' ? 'light' : 'dark',
      snow: typeof value.snow === 'boolean' ? value.snow : defaults.snow,
      selected: readProductIds(value.selected),
      purchased: readProductIds(value.purchased),
    }
  } catch {
    return defaults
  }
}

export function usePreferences() {
  const [preferences, setPreferences] = useState(readPreferences)

  useEffect(() => {
    document.documentElement.dataset.theme = preferences.theme
    try {
      localStorage.setItem(storageKey, JSON.stringify(preferences))
    } catch {
    }
  }, [preferences])

  function toggleGift(key: 'selected' | 'purchased', id: string) {
    setPreferences((current) => ({
      ...current,
      [key]: current[key].includes(id)
        ? current[key].filter((savedId) => savedId !== id)
        : [...current[key], id],
    }))
  }

  function toggleTheme() {
    setPreferences((current) => ({ ...current, theme: current.theme === 'dark' ? 'light' : 'dark' }))
  }

  function toggleSnow() {
    setPreferences((current) => ({ ...current, snow: !current.snow }))
  }

  return { preferences, toggleGift, toggleTheme, toggleSnow }
}
