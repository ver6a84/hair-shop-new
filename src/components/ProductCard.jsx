'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import styles from './ProductCard.module.css'
import { getImageUrlByKey } from '@/api/images'
import { CATEGORIES_URLS, FEATURES } from '@/utils/constants'
import { getLocalizedField } from '@/utils/i18n'
import { formatPrice } from '@/utils/format'
import { useDiscount } from '@/hooks/useDiscount'
import { useTranslation } from '@/hooks/useTranslation'
import { useCart, useFavorites } from '@/context'
import { useSwatchRow } from '@/hooks/useSwatchRow'
import UiIcon from './ui/UiIcon'
import Rating from '@/components/Rating.jsx'

const HAIR_TYPE_TAG = { 1: 'natural', 2: 'synthetic' }

// `fullWidthOnPhone`: the card takes the whole row on phones, so it needs a larger picture there
export default function ProductCard({ product, className = '', fullWidthOnPhone = false }) {
  // start with the first colour in stock, the same one the product page opens by default
  const defaultVariant = Math.max((product.variants || []).findIndex((variant) => variant.availability !== false), 0)
  const [selectedVariant, setSelectedVariant] = useState(defaultVariant)
  const [isAdded, setIsAdded] = useState(false)
  const { t, locale } = useTranslation()
  const { addToCart } = useCart()
  const { promo, discounted } = useDiscount()
  const { isFavorite, toggleFavorite } = useFavorites()
  const swatchRow = useSwatchRow(product.variants?.length || 0)

  useEffect(() => {
    if (!isAdded) return
    const timeout = setTimeout(() => setIsAdded(false), 2000)
    return () => clearTimeout(timeout)
  }, [isAdded])

  const variants = product.variants || []
  const selected = variants[selectedVariant] || variants[0]
  if (!selected) return null

  const productName = getLocalizedField(product, 'display_name', locale)
  const colorName = (variant) => getLocalizedField(variant, 'color_display_name', locale) || variant.color
  // products without colours (accessories) keep an empty row, so the cards stay aligned
  const hasColors = variants.some((variant) => variant.color)
  // the picked colour goes into the link; the default one does not, so crawlers get the canonical url
  const variantQuery = selected === variants[defaultVariant] ? '' : `?variant=${selected.id}`
  const productPath = `/products/${CATEGORIES_URLS[product.category] || 'wigs'}/${product.id}${variantQuery}`
  const favorite = isFavorite(product.id)
  const tag = HAIR_TYPE_TAG[product.type]
  const isAvailable = selected.availability !== false

  const handleBuy = () => {
    addToCart({
      product_id: product.id,
      variantId: selected.id,
      name: product.display_name,
      name_ru: product.display_name_ru,
      price: selected.price,
      image: selected.images[0],
      article: product.article,
      quantity: 1,
      color: selected.color,
      color_display_name: selected.color_display_name || null,
      color_display_name_ru: selected.color_display_name_ru || null,
      category: product.category
    })
    setIsAdded(true)
  }

  return (
    <article className={`${styles.card} ${className}`}>
      <div className={styles.media}>
        <Link href={productPath} className={styles['image-link']} tabIndex={-1} aria-hidden="true">
          <img
            src={getImageUrlByKey(selected.images[0], { width: 400, height: 534, quality: 90 })}
            srcSet={`
              ${getImageUrlByKey(selected.images[0], { width: 320, height: 427, quality: 90 })} 320w,
              ${getImageUrlByKey(selected.images[0], { width: 600, height: 800, quality: 90 })} 600w${fullWidthOnPhone ? `,
              ${getImageUrlByKey(selected.images[0], { width: 900, height: 1200, quality: 85 })} 900w` : ''}
            `}
            sizes={`(max-width: 639px) ${fullWidthOnPhone ? '100vw' : '230px'}, (max-width: 1024px) 50vw, 400px`}
            width={400}
            height={534}
            alt=""
            loading="lazy"
            decoding="async"
            className={styles.image}
          />
        </Link>

        {tag && (
          <span className={`ds-tag ds-tag--${tag} ${styles.tag}`}>{t(`hairTypes.${product.type}`)}</span>
        )}

        {FEATURES.FAVORITES && (
          <button
            type="button"
            className={`${styles.favorite} ${favorite ? styles['favorite-active'] : ''}`}
            onClick={() => toggleFavorite(product.id)}
            aria-pressed={favorite}
            aria-label={favorite ? t('favorites.remove') : t('favorites.add')}
            title={favorite ? t('favorites.remove') : t('favorites.add')}
          >
            <UiIcon name="heart" size={18} filled={favorite} />
          </button>
        )}
      </div>

      <div className={styles.body}>
        {/* every slot has a fixed height, so all cards in a grid are the same size */}
        <div className={styles.info}>
          <div
            className={`${styles['swatches-wrap']} ${swatchRow.edges.start ? styles['fade-start'] : ''} ${swatchRow.edges.end ? styles['fade-end'] : ''}`}
          >
            <div
              ref={swatchRow.ref}
              className={styles.swatches}
              style={{ gap: `${swatchRow.gap}px`, minHeight: 48 }}
              role="group"
              aria-label={t('products.colors')}
            >
              {hasColors && variants.map((variant, index) => (
                <button
                  key={variant.id}
                  type="button"
                  className={`${styles.swatch} ${index === selectedVariant ? styles['swatch-active'] : ''}`}
                  onClick={() => setSelectedVariant(index)}
                  aria-pressed={index === selectedVariant}
                  aria-label={colorName(variant)}
                  title={colorName(variant)}
                >
                  <img
                    src={getImageUrlByKey(variant.images[0], { width: 80, height: 80, quality: 80 })}
                    alt=""
                    width={40}
                    height={40}
                    loading="lazy"
                  />
                </button>
              ))}
            </div>
          </div>

          <h3 className={styles.title} title={productName}>
            <Link href={productPath}>{productName}</Link>
          </h3>
          <p className={styles.color}>{colorName(selected)}</p>
          <div className={styles['rating-slot']}>
            <Rating product_id={product.id} />
          </div>
        </div>

        <div className={styles.footer}>
          <div className={styles.price}>
            {/* the old price takes the place of the label, so the card keeps its height */}
            {promo ? (
              <s className={styles['price-before']}>
                <span className="visually-hidden">{t('discount.oldPrice')} </span>
                {formatPrice(selected.price)} {t('currency')}
              </s>
            ) : (
              <span className={styles['price-label']}>{t('products.price')}</span>
            )}
            <span className={styles['price-value']}>
              {formatPrice(discounted(selected.price))} {t('currency')}
            </span>
          </div>
          <button
            type="button"
            className={`btn btn-primary btn-sm ${styles.buy}`}
            onClick={handleBuy}
            disabled={!isAvailable}
            aria-live="polite"
          >
            <UiIcon name={isAdded ? 'check' : 'bag'} size={18} />
            <span className={styles['buy-text']}>
              {!isAvailable ? t('product.outOfStock') : isAdded ? t('products.added') : t('products.buy')}
            </span>
          </button>
        </div>
      </div>
    </article>
  )
}
