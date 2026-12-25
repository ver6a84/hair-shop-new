import { useSyncExternalStore } from 'react'
import { PROMO_COOKIE, applyDiscount, parsePromo } from '@/utils/discount'

const readPromo = () => {
  const cookie = document.cookie.split('; ').find((part) => part.startsWith(`${PROMO_COOKIE}=`))
  return parsePromo(cookie?.slice(PROMO_COOKIE.length + 1))
}
const subscribe = () => () => {}

// the server always renders full prices (search engines and static pages), the browser then applies the discount
export function useDiscount() {
  const promo = useSyncExternalStore(subscribe, readPromo, () => null)
  return { promo, discounted: (price) => (promo ? applyDiscount(price) : price) }
}
