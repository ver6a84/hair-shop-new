import Head from 'next/head'
import BreadCrumb from '@/components/BreadCrumb'
import { CategoryGrid } from '@/components/home/HomeCategories'
import StoreSection from '@/components/home/StoreSection'
import { useTranslation } from '@/hooks/useTranslation'
import styles from '@/components/catalog/Catalog.module.css'

// /products: the list of categories
export default function CatalogPage() {
  const { t } = useTranslation()

  return (
    <>
      <Head>
        <title>{t('meta.catalogTitle')}</title>
      </Head>
      <div className={`${styles.page} ds-container`}>
        <BreadCrumb />
        <header className={`${styles.head} ${styles['head-spaced']}`}>
          <span className="t-eyebrow">{t('home.categories.eyebrow')}</span>
          <h1 className={`t-headline-xl ${styles.title}`}>{t('breadcrumb.catalog')}</h1>
          <p className={`t-body-md t-secondary ${styles.intro}`}>{t('home.categories.text')}</p>
        </header>
        <CategoryGrid />
      </div>
      <StoreSection />
    </>
  )
}
