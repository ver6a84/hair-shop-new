import Link from 'next/link'
import { getImageUrlByKey } from '@/api/images'
import { useTranslation } from '@/hooks/useTranslation'
import { formatPrice } from '@/utils/format'
import { getLocalizedField } from '@/utils/i18n'
import styles from './Info.module.css'

const MAX_PROPERTIES = 6

// a shop product inside an article; the price and properties come from the shop.
// renders nothing when the product could not be loaded, so the article still works
export default function ArticleProduct({ product, href, tag, buttonLabel }) {
  const { t, locale } = useTranslation()
  const variant = product?.variants?.[0]
  if (!variant) return null

  const name = getLocalizedField(product, 'display_name', locale)

  return (
    <div className={styles.product}>
      <img
        src={getImageUrlByKey(variant.images[0], { width: 600, height: 800, quality: 90 })}
        alt={name}
        width={600}
        height={800}
        loading="lazy"
      />
      <div>
        <span className="ds-tag ds-tag--synthetic">{tag}</span>
        <p className={styles['product-name']}>{name}</p>
        <dl>
          {(product.attributes || []).slice(0, MAX_PROPERTIES).map((item) => (
            <div key={item.label}>
              <dt>{getLocalizedField(item, 'label', locale)}</dt>
              <dd>{getLocalizedField(item, 'value', locale)}</dd>
            </div>
          ))}
        </dl>
        <p className={styles['product-price']}>{formatPrice(variant.price)} {t('currency')}</p>
        <Link href={href} className={`btn btn-primary ${styles['product-button']}`}>{buttonLabel}</Link>
      </div>
    </div>
  )
}
