import { NextResponse } from 'next/server'
import { PROMO_COOKIE, PROMO_COOKIE_MAX_AGE, PROMO_PARAM, parsePromo } from '@/utils/discount'

// set by the server on purpose: safari keeps cookies written by scripts for 7 days at most
export function middleware(request) {
  const response = NextResponse.next()
  const promo = parsePromo(request.nextUrl.searchParams.get(PROMO_PARAM))
  if (promo) {
    // not httpOnly: the page reads it to show the discounted prices
    response.cookies.set(PROMO_COOKIE, promo, { path: '/', maxAge: PROMO_COOKIE_MAX_AGE, sameSite: 'lax', secure: process.env.NODE_ENV === 'production' })
  }
  return response
}

// runs only for links that carry the parameter; the home page needs its own entry
export const config = {
  matcher: [
    { source: '/', has: [{ type: 'query', key: 'promo' }] },
    { source: '/((?!api|_next/static|_next/image).*)', has: [{ type: 'query', key: 'promo' }] },
  ],
}
