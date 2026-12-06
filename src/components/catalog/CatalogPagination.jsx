'use client'

import Link from 'next/link'
import { usePathname, useSearchParams } from 'next/navigation'
import { useTranslation } from '@/hooks/useTranslation'
import UiIcon from '../ui/UiIcon'
import styles from './Catalog.module.css'

// 1 … 4 5 6 … 12: the first and last page, the current one and its neighbours
const pageList = (page, totalPages) => {
  const pages = new Set([1, totalPages, page - 1, page, page + 1])
  const sorted = [...pages].filter((p) => p >= 1 && p <= totalPages).sort((a, b) => a - b)
  const list = []
  sorted.forEach((p, index) => {
    const previous = sorted[index - 1]
    if (previous && p - previous === 2) list.push(previous + 1)
    else if (previous && p - previous > 2) list.push(`gap-${p}`)
    list.push(p)
  })
  return list
}

export default function CatalogPagination({ page, totalPages, totalProducts, perPage, shownCount }) {
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const { t } = useTranslation()

  if (!totalProducts || !shownCount) return null

  const hrefFor = (target) => {
    const params = new URLSearchParams(searchParams?.toString() || '')
    params.set('page', String(target))
    return `${pathname}?${params.toString()}`
  }

  const from = (page - 1) * perPage + 1
  const to = from + shownCount - 1

  return (
    <div className={styles.pagination}>
      <p className={styles['pagination-info']}>{t('catalog.shown', { from, to, total: totalProducts })}</p>

      {totalPages > 1 && (
        <nav className={styles.pages} aria-label={t('pagination.label')}>
          {page > 1 ? (
            <Link href={hrefFor(page - 1)} className={styles['page-arrow']} aria-label={t('pagination.prev')} rel="prev">
              <UiIcon name="chevronLeft" size={18} />
            </Link>
          ) : (
            <span className={`${styles['page-arrow']} ${styles['page-disabled']}`} aria-hidden="true">
              <UiIcon name="chevronLeft" size={18} />
            </span>
          )}

          {pageList(page, totalPages).map((item) =>
            typeof item === 'string' ? (
              <span key={item} className={styles['page-gap']} aria-hidden="true">…</span>
            ) : (
              <Link
                key={item}
                href={hrefFor(item)}
                className={`${styles['page-number']} ${item === page ? styles['page-current'] : ''}`}
                aria-current={item === page ? 'page' : undefined}
                aria-label={t('catalog.page', { page: item })}
              >
                {item}
              </Link>
            )
          )}

          {page < totalPages ? (
            <Link href={hrefFor(page + 1)} className={styles['page-arrow']} aria-label={t('pagination.next')} rel="next">
              <UiIcon name="chevronRight" size={18} />
            </Link>
          ) : (
            <span className={`${styles['page-arrow']} ${styles['page-disabled']}`} aria-hidden="true">
              <UiIcon name="chevronRight" size={18} />
            </span>
          )}
        </nav>
      )}
    </div>
  )
}
