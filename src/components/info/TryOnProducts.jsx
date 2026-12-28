import Link from 'next/link'
import { getImageUrlByKey } from '@/api/images'
import Price from '@/components/Price'
import { useTranslation } from '@/hooks/useTranslation'
import { CATEGORIES_URLS } from '@/utils/constants'
import { getLocalizedField } from '@/utils/i18n'
import styles from './Info.module.css'

// wigs inside the try-on article; every link opens the try-on window on the product page.
// renders nothing when the products could not be loaded, so the article still works
export default function TryOnProducts({ products = [], buttonLabel }) {
  const { locale } = useTranslation()
  const items = products
    .map((product) => ({ product, variant: product.variants?.find((item) => item.availability && item.images?.length) }))
    .filter(({ variant }) => variant)
  if (!items.length) return null

  return (
    <div className={styles['try-on-products']}>
      {items.map(({ product, variant }) => {
        const name = getLocalizedField(product, 'display_name', locale)
        return (
          <Link
            key={product.id}
            href={`/products/${CATEGORIES_URLS[product.category]}/${product.id}?variant=${variant.id}&try-on=1`}
            className={styles['try-on-product']}
          >
            <img
              src={getImageUrlByKey(variant.images[0], { width: 400, height: 534, quality: 90 })}
              alt={name}
              width={400}
              height={534}
              loading="lazy"
            />
            <span className={styles['try-on-name']}>{name}</span>
            <span className={styles['try-on-price']}><Price value={variant.price} /></span>
            <span className={styles['try-on-button']}>{buttonLabel}</span>
          </Link>
        )
      })}
    </div>
  )
}
