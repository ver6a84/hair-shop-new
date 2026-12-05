'use client'

import Link from 'next/link'
import { useRouter } from 'next/router'
import { FEATURES, ROUTES } from '@/utils/constants'
import { useCart, useFavorites } from '@/context'
import { useTranslation } from '@/hooks/useTranslation'
import UiIcon from './ui/UiIcon'
import styles from './MobileTabBar.module.css'

// bottom navigation on phones, as in the mobile Stitch screens
export default function MobileTabBar() {
  const { pathname } = useRouter()
  const { t } = useTranslation()
  const { itemCount } = useCart()
  const { favoritesCount } = useFavorites()

  const tabs = [
    { href: '/', icon: 'store', label: t('tabbar.home'), active: pathname === '/' },
    { href: ROUTES.PRODUCTS, icon: 'grid', label: t('tabbar.catalog'), active: pathname.startsWith('/products') },
    { href: ROUTES.CONTACT_US, icon: 'chat', label: t('tabbar.consultation'), active: pathname === ROUTES.CONTACT_US },
    FEATURES.FAVORITES && {
      href: ROUTES.FAVORITES,
      icon: 'heart',
      label: t('tabbar.favorites'),
      active: pathname === ROUTES.FAVORITES,
      count: favoritesCount,
    },
    { href: ROUTES.CART, icon: 'bag', label: t('tabbar.cart'), active: pathname === ROUTES.CART, count: itemCount },
  ].filter(Boolean)

  return (
    <nav className={styles.tabbar} aria-label={t('tabbar.label')}>
      {tabs.map((tab) => (
        <Link
          key={tab.href}
          href={tab.href}
          className={`${styles.tab} ${tab.active ? styles.active : ''}`}
          aria-current={tab.active ? 'page' : undefined}
        >
          <span className={styles.icon}>
            <UiIcon name={tab.icon} size={22} />
            {tab.count > 0 && <span className={styles.badge}>{tab.count}</span>}
          </span>
          <span className={styles.label}>{tab.label}</span>
        </Link>
      ))}
    </nav>
  )
}
