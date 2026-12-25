// partner links: any page with ?promo=bonushub gives 10% off for 30 days.
// the browser only shows the discount; the order is priced again by the worker (src/pricing.ts there)
export const PROMO_PARAM = 'promo'
export const PROMO_COOKIE = 'promo'
export const PROMO_COOKIE_MAX_AGE = 60 * 60 * 24 * 30
export const PROMO_DISCOUNT_PERCENT = 10

// the only names that give the discount, in lower case; add new partners here and in the other project
const PROMO_CODES = ['bonushub']

export const parsePromo = (value) => {
  const code = typeof value === 'string' ? value.trim().toLowerCase() : ''
  return PROMO_CODES.includes(code) ? code : null
}

export const applyDiscount = (price) => Math.round((price * (100 - PROMO_DISCOUNT_PERCENT)) / 100)

// the catalog price filter is typed in discounted prices, while the api filters by full ones
export const toFullPriceRange = ({ minPrice, maxPrice }) => {
  const rate = (100 - PROMO_DISCOUNT_PERCENT) / 100
  return {
    ...(Number(minPrice) > 0 && { minPrice: Math.ceil((Number(minPrice) - 0.5) / rate) }),
    ...(Number(maxPrice) > 0 && { maxPrice: Math.ceil((Number(maxPrice) + 0.5) / rate) - 1 }),
  }
}
