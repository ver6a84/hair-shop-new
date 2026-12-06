import Link from 'next/link'
import { CATEGORIES_URLS, CATEGORY_IMAGES, PRODUCT_CATEGORIES } from '@/utils/constants'
import { useTranslation } from '@/hooks/useTranslation'
import UiIcon from '../ui/UiIcon'
import styles from './Home.module.css'

export default function HomeCategories() {
  const { t } = useTranslation()

  return (
    <section className="ds-section">
      <div className="ds-container">
        <div className="ds-section-head">
          <div>
            <span className="t-eyebrow">{t('home.categories.eyebrow')}</span>
            <h2 className="t-headline-lg">{t('home.ourProducts')}</h2>
          </div>
          <p className="t-body-md t-secondary">{t('home.categories.text')}</p>
        </div>

        <CategoryGrid />
      </div>
    </section>
  )
}

// the category cards; also used on the /products page
export function CategoryGrid() {
  const { t } = useTranslation()

  return (
    <div className={styles.categories}>
      {Object.values(PRODUCT_CATEGORIES).map((categoryId) => {
        const image = CATEGORY_IMAGES[categoryId]
        return (
          <Link key={categoryId} href={`/products/${CATEGORIES_URLS[categoryId]}`} className={styles.category}>
            <div className={styles['category-media']}>
              {image ? (
                <img src={image} alt="" width={576} height={768} loading="lazy" />
              ) : (
                // TODO(redesign): add a photo for the category — see REDESIGN_TODO.md
                <div className={styles['category-placeholder']}>
                  <UiIcon name="comb" size={56} strokeWidth={1.25} />
                </div>
              )}
            </div>
            <h3 className={`t-headline-sm ${styles['category-title']}`}>{t(`categories.${categoryId}`)}</h3>
            <p className={`t-body-sm t-secondary ${styles['category-text']}`}>
              {t(`home.categories.descriptions.${categoryId}`)}
            </p>
            <span className={styles['more-link']}>
              {t('home.categories.viewAll')}
              <UiIcon name="arrowRight" size={18} />
            </span>
          </Link>
        )
      })}
    </div>
  )
}
