'use client'

import Link from 'next/link'
import { usePathname, useSearchParams } from 'next/navigation'
import { useFilters } from '@/context'
import { PRODUCT_CATEGORIES } from '@/utils/constants'
import { useTranslation } from '@/hooks/useTranslation'
import Breadcrumb from './BreadCrumb'
import ProductCard from './ProductCard'
import UiIcon from './ui/UiIcon'
import CatalogFilters from './catalog/CatalogFilters'
import CatalogToolbar from './catalog/CatalogToolbar'
import CatalogPagination from './catalog/CatalogPagination'
import StoreSection from './home/StoreSection'
import styles from './catalog/Catalog.module.css'

const LENGTHS = ['SHORT', 'MEDIUM', 'LONG']

export default function Products({ products, totalPages, totalProducts, page, perPage, selectedCategory }) {
  const { selectedType, selectedLength, minPrice, maxPrice, clearFilters } = useFilters()
  const { t } = useTranslation()
  const pathname = usePathname()
  const searchParams = useSearchParams()

  // a length tab keeps the other filters and the sorting, and goes back to page 1
  const lengthHref = (length) => {
    const params = new URLSearchParams(searchParams?.toString() || '')
    if (length) params.set('length', length)
    else params.delete('length')
    params.set('page', '1')
    return `${pathname}?${params.toString()}`
  }

  const safeProducts = Array.isArray(products) ? products : []
  const hasFilters = selectedType.length > 0 || selectedLength.length > 0 || Boolean(minPrice) || Boolean(maxPrice)
  // hair type and length mean nothing for accessories
  const hasHairFilters = selectedCategory !== PRODUCT_CATEGORIES.ACCESSORIES

  return (
    <>
      <div className={`${styles.page} ds-container`}>
        <Breadcrumb categoryId={selectedCategory} />

        <header className={styles.head}>
          <span className="t-eyebrow">{t('catalog.eyebrow')}</span>
          <h1 className={`t-headline-xl ${styles.title}`}>{t(`categories.${selectedCategory}`)}</h1>
          <p className={`t-body-md t-secondary ${styles.intro}`}>{t(`catalog.intro.${selectedCategory}`)}</p>
        </header>

        {selectedCategory === PRODUCT_CATEGORIES.WIGS && (
          <nav className={styles.tabs} aria-label={t('catalog.length')}>
            <Link
              href={lengthHref(null)}
              className={`${styles.tab} ${selectedLength.length === 0 ? styles['tab-active'] : ''}`}
              aria-current={selectedLength.length === 0 ? 'true' : undefined}
              scroll={false}
            >
              {t('catalog.all')}
            </Link>
            {LENGTHS.map((length) => {
              const active = selectedLength.length === 1 && selectedLength[0] === length
              return (
                <Link
                  key={length}
                  href={lengthHref(length)}
                  className={`${styles.tab} ${active ? styles['tab-active'] : ''}`}
                  aria-current={active ? 'true' : undefined}
                  scroll={false}
                >
                  {t(`catalog.lengthTabs.${length}`)}
                </Link>
              )
            })}
          </nav>
        )}

        <div className={styles.layout}>
          <CatalogFilters totalProducts={totalProducts} hasHairFilters={hasHairFilters} />

          <div className={styles.results}>
            <CatalogToolbar totalProducts={totalProducts} />

            {safeProducts.length > 0 ? (
              <div className={styles.grid}>
                {safeProducts.map((product) => (
                  <ProductCard key={product.id} product={product} fullWidthOnPhone />
                ))}
              </div>
            ) : (
              <div className={styles.empty}>
                <span className="ds-icon-bubble"><UiIcon name="search" size={20} /></span>
                <h2 className="t-headline-md">{t('catalog.emptyTitle')}</h2>
                <p className="t-body-sm t-secondary">
                  {hasFilters ? t('catalog.emptyText') : t('catalog.emptyCategoryText')}
                </p>
                {hasFilters && (
                  <button type="button" className="btn btn-soft btn-sm" onClick={clearFilters}>
                    {t('catalog.resetAll')}
                  </button>
                )}
              </div>
            )}

            <CatalogPagination
              page={page}
              totalPages={totalPages}
              totalProducts={totalProducts}
              perPage={perPage}
              shownCount={safeProducts.length}
            />
          </div>
        </div>
      </div>

      <StoreSection />
    </>
  )
}
