import { useEffect, useState } from 'react'
import Head from 'next/head'
import Link from 'next/link'
import ProductCard from '@/components/ProductCard'
import ProductGridSkeleton from '@/components/ProductGridSkeleton'
import UiIcon from '@/components/ui/UiIcon'
import { getProducts } from '@/api'
import { useFavorites } from '@/context'
import { ROUTES } from '@/utils/constants'
import { useTranslation } from '@/hooks/useTranslation'
import styles from '@/styles/listing.module.css'

// the list lives in the browser (localStorage), so the products are loaded on the client
export default function FavoritesPage() {
  const { t } = useTranslation()
  const { favoriteIds, isReady } = useFavorites()
  const [products, setProducts] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const idsKey = favoriteIds.join(',')

  useEffect(() => {
    if (!isReady) return
    if (!idsKey) {
      setProducts([])
      setIsLoading(false)
      return
    }

    let cancelled = false
    setIsLoading(true)
    getProducts({ ids: idsKey, limit: 100 })
      .then(({ items }) => {
        if (!cancelled) setProducts(items || [])
      })
      .catch(() => {
        if (!cancelled) setProducts([])
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [idsKey, isReady])

  // a product removed with the heart disappears at once, without a new request
  const visible = products.filter((product) => favoriteIds.includes(product.id))

  return (
    <>
      <Head>
        <title>{t('meta.favoritesTitle')}</title>
        <meta name="robots" content="noindex" />
      </Head>
      <div className={`${styles.page} ds-container`}>
        <div className={styles.head}>
          <span className="t-eyebrow">{t('favorites.eyebrow')}</span>
          <h1 className="t-headline-lg">{t('favorites.title')}</h1>
        </div>

        {isLoading ? (
          <div className={styles.grid}>
            <ProductGridSkeleton count={Math.min(favoriteIds.length || 4, 8)} />
          </div>
        ) : visible.length ? (
          <div className={styles.grid}>
            {visible.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          <div className={styles.empty}>
            <UiIcon name="heart" size={48} strokeWidth={1.25} className={styles['empty-icon']} />
            <h2 className="t-headline-sm">{t('favorites.emptyTitle')}</h2>
            <p className="t-body-md t-secondary">{t('favorites.emptyText')}</p>
            <Link href={ROUTES.PRODUCTS} className="btn btn-primary">
              {t('favorites.toCatalog')}
            </Link>
          </div>
        )}
      </div>
    </>
  )
}
