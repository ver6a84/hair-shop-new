'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/router'
import { CONTACTS, FEATURES, ROUTES } from '@/utils/constants'
import { useCart, useFavorites } from '@/context'
import { useTranslation } from '@/hooks/useTranslation'
import { formatPrice } from '@/utils/format'
import UiIcon from './ui/UiIcon'
import LanguageToggle from './LanguageToggle'
import styles from './Header.module.css'

const NAV_LINKS = [
  { href: '/', key: 'home', exact: true },
  { href: '/products/wigs', key: 'wigs' },
  { href: '/products/tails', key: 'tails' },
  { href: '/products/toppers', key: 'toppers' },
  { href: '/products/accessories', key: 'accessories' },
  { href: ROUTES.CARE, key: 'care' },
  { href: ROUTES.ABOUT, key: 'about' },
  { href: ROUTES.CONTACT, key: 'contacts' },
]

// quick links under the search field; they open existing catalog filters
const POPULAR_LINKS = [
  { href: '/products/wigs?length=SHORT', key: 'popularShort' },
  { href: '/products/wigs?type=1', key: 'popularNatural' },
  { href: '/products/tails', key: 'popularTails' },
]

function SearchForm({ className = '', autoFocus = false, onDone }) {
  const router = useRouter()
  const { t } = useTranslation()
  const [query, setQuery] = useState(typeof router.query.q === 'string' ? router.query.q : '')

  const handleSubmit = (e) => {
    e.preventDefault()
    const q = query.trim()
    if (!q) return
    router.push({ pathname: ROUTES.SEARCH, query: { q } })
    onDone?.()
  }

  return (
    <form role="search" className={`${styles.search} ${className}`} onSubmit={handleSubmit} action={ROUTES.SEARCH}>
      <UiIcon name="search" size={18} className={styles['search-icon']} />
      <input
        type="search"
        name="q"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder={t('header.searchPlaceholder')}
        aria-label={t('header.searchLabel')}
        autoFocus={autoFocus}
        className={styles['search-input']}
      />
    </form>
  )
}

export default function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [isSearchOpen, setIsSearchOpen] = useState(false)
  const { pathname, asPath } = useRouter()
  const { t } = useTranslation()
  const { total, itemCount } = useCart()
  const { favoritesCount } = useFavorites()

  const closeMenu = () => setIsMenuOpen(false)

  useEffect(() => {
    document.documentElement.classList.toggle('menu-open', isMenuOpen)
  }, [isMenuOpen])

  // close the drawers after navigation
  useEffect(() => {
    setIsMenuOpen(false)
    setIsSearchOpen(false)
  }, [asPath])

  const isActive = ({ href, exact }) => {
    const path = asPath.split('?')[0]
    return exact ? pathname === href : path === href || path.startsWith(`${href}/`)
  }

  const navLinks = NAV_LINKS.map((link) => (
    <Link
      key={link.href}
      href={link.href}
      className={isActive(link) ? styles.active : undefined}
      aria-current={isActive(link) ? 'page' : undefined}
      onClick={closeMenu}
    >
      {t(`header.nav.${link.key}`)}
    </Link>
  ))

  return (
    <>
      {/* contact bar: scrolls away, only the header below sticks */}
      <div className={styles.topbar}>
        <div className={`${styles['topbar-inner']} ds-container`}>
          <div className={styles['topbar-group']}>
            <span className={styles['topbar-item']}>
              <UiIcon name="phone" size={15} className={styles['topbar-icon']} />
              {CONTACTS.phones.map((phone, index) => (
                <span key={phone.href} className={styles['topbar-item']}>
                  {index > 0 && <span className={styles.divider} aria-hidden="true">|</span>}
                  <a href={phone.href}>{phone.label}</a>
                </span>
              ))}
            </span>
            <span className={`${styles['topbar-item']} ${styles['from-md']}`}>
              <UiIcon name="pin" size={15} className={styles['topbar-icon']} />
              {t('header.address')}
            </span>
            <span className={`${styles['topbar-item']} ${styles['from-lg']}`}>
              <UiIcon name="clock" size={15} className={styles['topbar-icon']} />
              {t('header.schedule')}
            </span>
          </div>
          <div className={styles['topbar-group']}>
            <span className={`${styles['topbar-item']} ${styles['topbar-accent']} ${styles['from-lg']}`}>
              <UiIcon name="truck" size={15} />
              {t('header.delivery')}
            </span>
            <LanguageToggle />
          </div>
        </div>
      </div>

      <header className={styles.header}>
        <div className={`${styles['main-row']} ds-container`}>
          <button
            type="button"
            className={`${styles['icon-btn']} ${styles['to-lg']}`}
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            aria-label={isMenuOpen ? t('header.closeMenu') : t('header.openMenu')}
            aria-expanded={isMenuOpen}
            aria-controls="mobile-menu"
          >
            <UiIcon name={isMenuOpen ? 'close' : 'menu'} size={24} />
          </button>

          <Link href="/" className={styles.logo} onClick={closeMenu}>
            <img src="/logo.webp" alt="" width={40} height={40} className={styles['logo-mark']} />
            <span className={styles['logo-text']}>
              <span className={styles['logo-name']}>{t('header.storeName')}</span>
              <span className={styles['logo-subtitle']}>{t('header.storeSubtitle')}</span>
            </span>
          </Link>

          {FEATURES.SEARCH && (
            <div className={`${styles['search-wrap']} ${styles['from-md']}`}>
              <SearchForm />
              <div className={`${styles.popular} ${styles['from-lg']}`}>
                <span>{t('header.popular')}</span>
                {POPULAR_LINKS.map((link, index) => (
                  <span key={link.href} className={styles['popular-item']}>
                    {index > 0 && <span className={styles.dot} aria-hidden="true">•</span>}
                    <Link href={link.href}>{t(`header.${link.key}`)}</Link>
                  </span>
                ))}
              </div>
            </div>
          )}

          <div className={styles.actions}>
            <a href={CONTACTS.phones[0].href} className={`${styles['icon-btn']} ${styles['to-md']}`} aria-label={t('header.call')}>
              <UiIcon name="phone" size={20} />
            </a>

            {FEATURES.SEARCH && (
              <button
                type="button"
                className={`${styles['icon-btn']} ${styles['to-md']}`}
                onClick={() => setIsSearchOpen(!isSearchOpen)}
                aria-label={t('header.searchLabel')}
                aria-expanded={isSearchOpen}
              >
                <UiIcon name="search" size={22} />
              </button>
            )}

            {FEATURES.FAVORITES && (
              <Link
                href={ROUTES.FAVORITES}
                className={`${styles['icon-btn']} ${styles['from-md']}`}
                aria-label={t('header.favorites')}
                title={t('header.favorites')}
              >
                <UiIcon name="heart" size={22} />
                {favoritesCount > 0 && <span className={styles.badge}>{favoritesCount}</span>}
              </Link>
            )}

            <Link href={ROUTES.CART} className={styles.cart} aria-label={t('header.cart', { count: itemCount })}>
              <UiIcon name="bag" size={20} className={styles['cart-icon']} />
              <span className={`${styles['cart-total']} ${styles['from-md']}`}>
                {formatPrice(total)} {t('currency')}
              </span>
              {itemCount > 0 && <span className={`${styles.badge} ${styles['to-md']}`}>{itemCount}</span>}
            </Link>

            {FEATURES.PROFILE && (
              // TODO(redesign): customer accounts do not exist yet — see REDESIGN_TODO.md
              <button
                type="button"
                className={`${styles.profile} ${styles['from-sm']}`}
                aria-disabled="true"
                title={t('header.profileSoon')}
                aria-label={t('header.profileSoon')}
              >
                <UiIcon name="user" size={18} />
              </button>
            )}
          </div>
        </div>

        {FEATURES.SEARCH && isSearchOpen && (
          <div className={`${styles['mobile-search']} ds-container ${styles['to-md']}`}>
            <SearchForm autoFocus onDone={() => setIsSearchOpen(false)} />
          </div>
        )}

        <div className={`${styles['nav-row']} ds-container ${styles['from-lg']}`}>
          <nav className={styles.nav} aria-label={t('header.mainNav')}>
            {navLinks}
          </nav>
          <div className={`${styles.messengers} ${styles['from-xl']}`}>
            <a href={CONTACTS.telegram} target="_blank" rel="noopener noreferrer">
              <UiIcon name="send" size={15} />
              Telegram
            </a>
            <a href={CONTACTS.viber}>
              <UiIcon name="chat" size={15} />
              Viber
            </a>
          </div>
        </div>

        <div
          id="mobile-menu"
          className={`${styles.drawer} ${isMenuOpen ? styles['drawer-open'] : ''}`}
          inert={!isMenuOpen}
        >
          <nav className={styles['drawer-nav']} aria-label={t('header.mainNav')}>
            {navLinks}
            {FEATURES.FAVORITES && (
              <Link href={ROUTES.FAVORITES} onClick={closeMenu}>
                {t('header.favorites')}
                {favoritesCount > 0 && ` (${favoritesCount})`}
              </Link>
            )}
          </nav>
          <div className={styles['drawer-info']}>
            {CONTACTS.phones.map((phone) => (
              <a key={phone.href} href={phone.href} className={styles['drawer-line']}>
                <UiIcon name="phone" size={16} />
                {phone.label}
              </a>
            ))}
            <span className={styles['drawer-line']}>
              <UiIcon name="pin" size={16} />
              {t('header.address')}
            </span>
            <span className={styles['drawer-line']}>
              <UiIcon name="clock" size={16} />
              {t('header.schedule')}
            </span>
            <div className={styles['drawer-messengers']}>
              <a href={CONTACTS.telegram} target="_blank" rel="noopener noreferrer" className="btn btn-soft btn-sm">
                <UiIcon name="send" size={16} />
                Telegram
              </a>
              <a href={CONTACTS.viber} className="btn btn-soft btn-sm">
                <UiIcon name="chat" size={16} />
                Viber
              </a>
            </div>
            <LanguageToggle className={styles['drawer-language']} />
          </div>
        </div>
      </header>
    </>
  )
}
