'use client'

import Link from 'next/link'
import { useTranslation } from '@/hooks/useTranslation'
import { getCategoryUrl } from '@/utils/urlBuilder'
import UiIcon from './ui/UiIcon'
import styles from './BreadCrumb.module.css'

// Головна › Каталог › Категорія › Товар; the last item is the current page and is not a link.
// Pages outside the catalog pass their own `trail`: Головна › …trail
export default function Breadcrumb({ categoryId, productName, items: trail }) {
  const { t } = useTranslation()

  const items = trail
    ? [{ href: '/', label: t('breadcrumb.home') }, ...trail]
    : [
        { href: '/', label: t('breadcrumb.home') },
        { href: '/products', label: t('breadcrumb.catalog') },
      ]
  if (!trail && categoryId) {
    items.push({ href: getCategoryUrl(categoryId), label: t(`categories.${categoryId}`) || t('categories.fallback') })
  }
  if (!trail && productName) {
    items.push({ label: productName })
  }

  return (
    <nav className={styles.breadcrumb} aria-label={t('breadcrumb.label')}>
      <ol className={styles.list}>
        {items.map((item, index) => {
          const last = index === items.length - 1
          return (
            <li key={item.href || item.label}>
              {index > 0 && <UiIcon name="chevronRight" size={14} className={styles.separator} />}
              {last ? (
                <span className={styles.current} aria-current="page">{item.label}</span>
              ) : (
                <Link href={item.href}>{item.label}</Link>
              )}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
