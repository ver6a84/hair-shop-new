import Head from 'next/head'
import Link from 'next/link'
import ProductCard from '@/components/ProductCard'
import UiIcon from '@/components/ui/UiIcon'
import { getProducts } from '@/api'
import { ROUTES } from '@/utils/constants'
import { useTranslation } from '@/hooks/useTranslation'
import styles from '@/styles/listing.module.css'

const RESULTS_LIMIT = 40

export async function getServerSideProps({ query }) {
  const q = typeof query.q === 'string' ? query.q.trim().slice(0, 100) : ''
  if (!q) return { props: { q, products: [] } }

  try {
    // TODO(redesign): until the worker understands `q` the api ignores it — see REDESIGN_TODO.md
    const { items } = await getProducts({ q, limit: RESULTS_LIMIT })
    return { props: { q, products: items || [] } }
  } catch {
    return { props: { q, products: [] } }
  }
}

export default function SearchPage({ q, products }) {
  const { t } = useTranslation()

  return (
    <>
      <Head>
        <title>{t('meta.searchTitle', { q })}</title>
        <meta name="robots" content="noindex" />
      </Head>
      <div className={`${styles.page} ds-container`}>
        <div className={styles.head}>
          <span className="t-eyebrow">{t('search.eyebrow')}</span>
          <h1 className="t-headline-lg">{q ? t('search.title', { q }) : t('search.titleEmpty')}</h1>
          {q && <p className="t-body-md t-secondary">{t('search.found', { count: products.length })}</p>}
          <form action={ROUTES.SEARCH} method="get" role="search" className={styles.search}>
            <input type="search" name="q" defaultValue={q} placeholder={t('header.searchPlaceholder')} aria-label={t('header.searchLabel')} />
            <button type="submit" className="btn btn-primary">
              <UiIcon name="search" size={18} />
              {t('search.submit')}
            </button>
          </form>
        </div>

        {products.length ? (
          <div className={styles.grid}>
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          q && (
            <div className={styles.empty}>
              <UiIcon name="search" size={48} strokeWidth={1.25} className={styles['empty-icon']} />
              <h2 className="t-headline-sm">{t('search.emptyTitle')}</h2>
              <p className="t-body-md t-secondary">{t('search.emptyText')}</p>
              <Link href={ROUTES.PRODUCTS} className="btn btn-primary">
                {t('favorites.toCatalog')}
              </Link>
            </div>
          )
        )}
      </div>
    </>
  )
}
