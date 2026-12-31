import Head from 'next/head'
import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import CanonicalLink from '@/components/CanonicalLink'
import Breadcrumb from '@/components/BreadCrumb'
import ProductCard from '@/components/ProductCard'
import WigTryOn from '@/components/WigTryOn'
import Icon from '@/components/icon'
import UiIcon from '@/components/ui/UiIcon'
import ProductGallery from '@/components/product/ProductGallery'
import ProductReviews from '@/components/product/ProductReviews'
import Stars from '@/components/product/Stars'
import { getProduct, getProducts } from '@/api'
import { getImageUrlByKey } from '@/api/images'
import { useCart, useFavorites } from '@/context'
import { useTranslation } from '@/hooks/useTranslation'
import useProductReviews from '@/hooks/useProductReviews'
import { CATEGORIES_URLS, CONTACTS, HAIR_LENGTHS, PRODUCT_CATEGORIES, ROUTES, SHINE_SPRAY_ID } from '@/utils/constants'
import Price from '@/components/Price'
import { getLocalizedField, getLocalizedUrl, hasRuTranslation } from '@/utils/i18n'
import styles from '@/components/product/Product.module.css'

// no length (accessories) means no length group: null would otherwise compare as 0 and match SHORT
const lengthKeyOf = (length) =>
  length
    ? Object.keys(HAIR_LENGTHS).find((key) => length >= HAIR_LENGTHS[key][0] && length <= HAIR_LENGTHS[key][1]) || null
    : null

export async function getServerSideProps(context) {
  const { id } = context.params
  const product = await getProduct(id)

  if (!product) {
    return { notFound: true }
  }

  // merchant feed links point at a specific colour: /products/wigs/<id>?variant=<variantId>
  const requestedVariant = product.variants.findIndex((v) => v.id === context.query.variant)
  // without a requested colour open the first one in stock, so the page (and its schema) is not "out of stock" by accident
  const variantIndex = requestedVariant >= 0 ? requestedVariant : product.variants.findIndex((v) => v.availability)

  // similar: same category and length group; a failure here must not break the page
  let similar = []
  try {
    const { items } = await getProducts({
      category: product.category,
      length: lengthKeyOf(product.length) || undefined,
      page: 1,
      limit: 5,
    })
    similar = (items || []).filter((item) => item.id !== product.id).slice(0, 4)
  } catch (error) {
    console.error('Failed to load similar products:', error)
  }

  return {
    props: {
      product,
      initialVariant: Math.max(variantIndex, 0),
      similar,
      // links from the try-on article open the try-on window right away
      openTryOn: context.query['try-on'] === '1' && product.category === PRODUCT_CATEGORIES.WIGS,
    },
  }
}

// next keeps the page mounted between products, so the key resets the colour, quantity and other state
export default function ProductPage(props) {
  return <ProductView key={`${props.product.id}:${props.initialVariant}`} {...props} />
}

function ProductView({ product, initialVariant = 0, similar = [], openTryOn = false }) {
  const { t, locale } = useTranslation()
  const { addToCart } = useCart()
  const { isFavorite, toggleFavorite } = useFavorites()
  const reviews = useProductReviews(product.id)

  const [selectedVariant, setSelectedVariant] = useState(initialVariant)
  const [quantity, setQuantity] = useState(1)
  const [status, setStatus] = useState(null)
  const [showTryOn, setShowTryOn] = useState(openTryOn)
  const [showStickyBar, setShowStickyBar] = useState(false)
  const buyRef = useRef(null)
  const statusTimer = useRef(null)

  const productName = getLocalizedField(product, 'display_name', locale)
  const productDescription = getLocalizedField(product, 'description', locale)
  const currentVariant = product.variants[selectedVariant]
  const available = Boolean(currentVariant.availability)
  const favorite = isFavorite(product.id)
  const isWig = product.category === PRODUCT_CATEGORIES.WIGS
  // accessories have their own properties instead of hair type and length, and usually no colour
  const isAccessory = product.category === PRODUCT_CATEGORIES.ACCESSORIES
  const attributes = product.attributes || []
  const showColor = product.variants.some((variant) => variant.color)
  const lengthKey = lengthKeyOf(product.length)
  const availableColors = product.variants.filter((v) => v.availability).length

  const colorName = (variant) => getLocalizedField(variant, 'color_display_name', locale) || variant.color
  // colour name as in the merchant feed, with the supplier code the shop works with
  const colorLabel = (variant) => {
    const name = getLocalizedField(variant, 'color_display_name', locale)
    return name ? `${name} (${variant.color})` : variant.color
  }

  const lengthLabel = product.length
    ? lengthKey
      ? t('productPage.lengthValue', { cm: product.length, label: t(`hairLengths.${lengthKey}`) })
      : t('product.lengthCm', { length: product.length })
    : t('hairLengths.unknown')

  // the bar at the bottom of a phone screen appears once the main buy button is scrolled past
  useEffect(() => {
    const target = buyRef.current
    if (!target || typeof IntersectionObserver === 'undefined') return undefined
    const observer = new IntersectionObserver(([entry]) => {
      setShowStickyBar(!entry.isIntersecting && entry.boundingClientRect.top < 0)
    })
    observer.observe(target)
    return () => observer.disconnect()
  }, [])

  useEffect(() => () => clearTimeout(statusTimer.current), [])

  // keep the end of the page (footer) from hiding under the buy bar
  useEffect(() => {
    const root = document.documentElement
    if (showStickyBar) root.style.setProperty('--buy-bar-space', '72px')
    else root.style.removeProperty('--buy-bar-space')
    return () => root.style.removeProperty('--buy-bar-space')
  }, [showStickyBar])

  const handleAddToCart = () => {
    clearTimeout(statusTimer.current)
    try {
      addToCart({
        product_id: product.id,
        variantId: currentVariant.id,
        name: product.display_name,
        name_ru: product.display_name_ru,
        price: currentVariant.price,
        image: currentVariant.images[0],
        article: product.article,
        quantity,
        color: currentVariant.color,
        color_display_name: currentVariant.color_display_name || null,
        color_display_name_ru: currentVariant.color_display_name_ru || null,
        category: product.category,
      })
      setStatus('success')
      statusTimer.current = setTimeout(() => setStatus(null), 6000)
    } catch (error) {
      console.error('Failed to add to cart:', error)
      setStatus('error')
      statusTimer.current = setTimeout(() => setStatus(null), 6000)
    }
  }

  const selectVariant = (index) => {
    setSelectedVariant(index)
    setStatus(null)
  }

  const categorySlug = CATEGORIES_URLS[product.category] || 'wigs'
  const productPath = `/products/${categorySlug}/${product.id}`
  const pageTitle = t('meta.productTitle', { name: productName })
  const metaDescription = (() => {
    const clean = productDescription?.replace(/\s+/g, ' ').trim()
    const suffix = t('meta.productDescriptionSuffix', { price: currentVariant.price })
    if (!clean) return t('meta.productDescriptionFallback', { name: productName, suffix })
    const maxLength = 155 - suffix.length - 1
    const truncated = clean.length > maxLength ? `${clean.slice(0, maxLength).trim()}…` : clean
    return `${truncated} ${suffix}`
  })()

  const schemaDescription = productDescription ? { description: productDescription.replace(/\s+/g, ' ').trim() } : {}
  const schemaVariant = (variant, path) => ({
    '@type': 'Product',
    ...(variant.images?.length ? { image: getImageUrlByKey(variant.images[0], { width: 600, height: 900 }) } : {}),
    offers: {
      '@type': 'Offer',
      priceCurrency: 'UAH',
      price: String(variant.price),
      availability: variant.availability ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
      url: getLocalizedUrl(path, locale),
    },
  })
  // several colours: a group listing all of them, the same whichever colour is selected.
  // ids match the merchant feed: sku = id, productGroupID = item_group_id
  const schemaProduct = {
    '@context': 'https://schema.org',
    ...(product.variants.length > 1
      ? {
          '@type': 'ProductGroup',
          name: productName,
          ...schemaDescription,
          url: getLocalizedUrl(productPath, locale),
          productGroupID: product.id,
          variesBy: ['https://schema.org/color'],
          hasVariant: product.variants.map((variant) => ({
            ...schemaVariant(variant, `${productPath}?variant=${variant.id}`),
            name: [productName, colorName(variant)].filter(Boolean).join(', '),
            ...schemaDescription,
            sku: variant.id,
            ...(colorName(variant) ? { color: colorName(variant) } : {}),
          })),
        }
      : {
          ...schemaVariant(currentVariant, productPath),
          name: productName,
          ...schemaDescription,
          sku: product.article,
        }),
  }

  const price = <Price value={currentVariant.price} />
  const buyLabel = available ? t('productPage.addToCart') : t('productPage.outOfStock')

  const specs = [
    [t('productPage.specs.article'), product.article],
    [t('productPage.specs.category'), t(`categories.${product.category}`)],
    !isAccessory && [t('productPage.specs.type'), t(`hairTypes.${product.type}`)],
    !isAccessory && [t('productPage.specs.length'), lengthLabel],
    showColor && [t('productPage.specs.color'), colorLabel(currentVariant)],
    showColor && product.variants.length > 1 && [t('productPage.specs.colors'), t('productPage.colorsCount', { count: availableColors })],
    ...attributes.map((item) => [getLocalizedField(item, 'label', locale), getLocalizedField(item, 'value', locale)]),
    [t('productPage.specs.availability'), available ? t('productPage.inStock') : t('productPage.outOfStock')],
  ].filter(Boolean)

  return (
    <>
      <Head>
        <title>{pageTitle}</title>
        <meta name="description" key="description" content={metaDescription} />
        <meta property="og:title" key="og:title" content={pageTitle} />
        <meta property="og:description" key="og:description" content={metaDescription} />
        <meta property="og:type" key="og:type" content="product" />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schemaProduct) }} />
      </Head>
      <CanonicalLink path={productPath} ruTranslated={hasRuTranslation(product)} />

      <div className={`${styles.page} ds-container`}>
        <Breadcrumb categoryId={product.category} productName={productName} />

        <div className={styles.layout}>
          <div className={styles['gallery-col']}>
            <ProductGallery
              key={currentVariant.id}
              images={currentVariant.images}
              alt={showColor ? `${productName} — ${colorName(currentVariant)}` : productName}
              overlay={
                <>
                  {!isAccessory && (
                    <span className={`ds-tag ${product.type === 1 ? 'ds-tag--natural' : 'ds-tag--synthetic'} ${styles['gallery-tag']}`}>
                      {t(`hairTypes.${product.type}`)}
                    </span>
                  )}
                  <button
                    type="button"
                    className={`${styles['gallery-favorite']} ${favorite ? styles['favorite-active'] : ''}`}
                    onClick={() => toggleFavorite(product.id)}
                    aria-pressed={favorite}
                    aria-label={favorite ? t('favorites.remove') : t('favorites.add')}
                    title={favorite ? t('favorites.remove') : t('favorites.add')}
                  >
                    <UiIcon name="heart" size={20} filled={favorite} />
                  </button>
                </>
              }
            />
          </div>

          <div className={styles.info}>
            <div className={styles.meta}>
              <span className={styles.article}>{t('productPage.article', { article: product.article })}</span>
              <span className={`${styles.stock} ${available ? '' : styles['stock-out']}`}>
                <span className={styles['stock-dot']} aria-hidden="true" />
                {available ? t('productPage.inStock') : t('productPage.outOfStock')}
              </span>
            </div>

            <h1 className={styles.title}>{productName}</h1>

            {reviews.count > 0 && (
              <a href="#reviews" className={styles['rating-link']}>
                <Stars value={reviews.average} size={16} label={t('productPage.rating', { value: reviews.average.toFixed(1) })} />
                <span>{reviews.average.toFixed(1)}</span>
                <span className={styles['rating-count']}>{t('reviews.count', { count: reviews.count })}</span>
              </a>
            )}

            <p className={styles.price}>{price}</p>

            {showColor && product.variants.length > 0 && (
              <div className={styles.option}>
                <p className={styles['option-label']}>
                  {t('productPage.color')}: <strong>{colorLabel(currentVariant)}</strong>
                </p>
                <div className={styles.colors} role="radiogroup" aria-label={t('productPage.color')}>
                  {product.variants.map((variant, index) => {
                    const active = index === selectedVariant
                    return (
                      <button
                        key={variant.id}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        className={`${styles.color} ${active ? styles['color-active'] : ''} ${variant.availability ? '' : styles['color-out']}`}
                        onClick={() => selectVariant(index)}
                        disabled={!variant.availability}
                        title={variant.availability ? colorLabel(variant) : t('productPage.colorOut', { color: colorLabel(variant) })}
                        aria-label={variant.availability ? colorLabel(variant) : t('productPage.colorOut', { color: colorLabel(variant) })}
                      >
                        <img src={getImageUrlByKey(variant.images[0], { width: 112, height: 112, quality: 90 })} alt="" width={56} height={56} loading="lazy" />
                      </button>
                    )
                  })}
                </div>
              </div>
            )}

            {!isAccessory && (
              <ul className={styles.facts}>
                <li><span>{t('productPage.specs.type')}</span>{t(`hairTypes.${product.type}`)}</li>
                <li><span>{t('productPage.specs.length')}</span>{lengthLabel}</li>
              </ul>
            )}

            <div className={styles.buy} ref={buyRef}>
              <div className={styles.quantity} role="group" aria-label={t('productPage.quantity')}>
                <button type="button" onClick={() => setQuantity((q) => Math.max(1, q - 1))} disabled={quantity <= 1} aria-label={t('productPage.decrease')}>
                  <UiIcon name="minus" size={18} />
                </button>
                <span aria-live="polite">{quantity}</span>
                <button type="button" onClick={() => setQuantity((q) => Math.min(99, q + 1))} aria-label={t('productPage.increase')}>
                  <UiIcon name="plus" size={18} />
                </button>
              </div>
              <button type="button" className={`btn btn-primary ${styles['buy-button']}`} onClick={handleAddToCart} disabled={!available}>
                <UiIcon name="bag" size={20} />
                {buyLabel}
              </button>
            </div>

            <div className={styles.status} role="status">
              {status === 'success' && (
                <p className={styles['status-ok']}>
                  <UiIcon name="check" size={18} />
                  {t('productPage.added')}
                  <Link href={ROUTES.CART}>{t('productPage.goToCart')}</Link>
                </p>
              )}
              {status === 'error' && <p className={styles['status-error']}>{t('productPage.addError')}</p>}
            </div>

            {isWig && (
              <button type="button" className={styles['try-on']} onClick={() => setShowTryOn(true)}>
                <span className="ds-icon-bubble"><UiIcon name="camera" size={20} /></span>
                <span>
                  <strong>{t('productPage.tryOn')}</strong>
                  <span>{t('productPage.tryOnNote')}</span>
                </span>
                <UiIcon name="chevronRight" size={20} className={styles['try-on-arrow']} />
              </button>
            )}

            <div className={styles.help}>
              <p className="t-headline-sm">{t('catalog.helpTitle')}</p>
              <p className="t-body-sm t-secondary">{t('catalog.helpText')}</p>
              <div className={styles['help-links']}>
                <a href={CONTACTS.telegram} target="_blank" rel="noopener noreferrer" className="btn btn-light btn-sm">
                  <Icon name="telegram" size={18} alt="" />
                  Telegram
                </a>
                <a href={CONTACTS.viber} className="btn btn-light btn-sm">
                  <Icon name="viber" size={18} alt="" />
                  Viber
                </a>
              </div>
              <a href={CONTACTS.mapsPlace} target="_blank" rel="noopener noreferrer" className={styles['store-link']}>
                <UiIcon name="store" size={20} />
                <span>
                  <strong>{t('productPage.store')}</strong>
                  <span>{t('header.address')} · {t('header.schedule')}</span>
                </span>
              </a>
            </div>

            <ul className={styles.benefits}>
              <li>
                <UiIcon name="truck" size={20} />
                <div>
                  <p className={styles['benefit-title']}>{t('home.benefits.delivery.title')}</p>
                  <p>{t('home.benefits.delivery.text')}</p>
                </div>
              </li>
              <li>
                <UiIcon name="wallet" size={20} />
                <div>
                  <p className={styles['benefit-title']}>{t('home.benefits.payment.title')}</p>
                  <p>{t('home.benefits.payment.text')}</p>
                </div>
              </li>
              <li>
                <UiIcon name="refresh" size={20} />
                <div>
                  <p className={styles['benefit-title']}>
                    <Link href={ROUTES.RETURN}>{t('home.benefits.return.title')}</Link>
                  </p>
                  <p>{t('home.benefits.return.text')}</p>
                </div>
              </li>
            </ul>
          </div>
        </div>

        <section className={styles.details} aria-labelledby="details-title">
          <h2 id="details-title" className="t-headline-lg">{t('productPage.details')}</h2>
          <div className={styles['details-grid']}>
            <div>
              {productDescription && <p className={styles.description}>{productDescription}</p>}
              {product.id === SHINE_SPRAY_ID && (
                <p className={styles['guide-link']}>
                  <Link href={ROUTES.SHINE_SPRAY}>{t('productPage.shineGuide')}</Link>
                </p>
              )}
            </div>
            <dl className={styles.specs}>
              {specs.map(([label, value]) => (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        <ProductReviews {...reviews} />
      </div>

      {similar.length > 0 && (
        <section className={`ds-section ${styles.similar}`}>
          <div className="ds-container">
            <div className="ds-section-head">
              <div>
                <span className="t-eyebrow">{t('productPage.similarEyebrow')}</span>
                <h2 className="t-headline-lg">{t('productPage.similar')}</h2>
              </div>
              <Link
                href={`/products/${categorySlug}${lengthKey ? `?length=${lengthKey}&page=1` : ''}`}
                className={styles['view-all']}
              >
                {t('productPage.viewAll')}
                <UiIcon name="arrowRight" size={18} />
              </Link>
            </div>
            <div className={styles['similar-grid']}>
              {similar.map((item) => (
                <ProductCard key={item.id} product={item} />
              ))}
            </div>
          </div>
        </section>
      )}

      <div className={`${styles['sticky-bar']} ${showStickyBar ? styles['sticky-bar-visible'] : ''}`} inert={!showStickyBar}>
        <div>
          <p className={styles['sticky-price']}>{price}</p>
          {showColor && <p className={styles['sticky-color']}>{colorName(currentVariant)}</p>}
        </div>
        <button type="button" className="btn btn-primary" onClick={handleAddToCart} disabled={!available}>
          <UiIcon name={status === 'success' ? 'check' : 'bag'} size={20} />
          {status === 'success' ? t('productPage.added') : buyLabel}
        </button>
      </div>

      {showTryOn && (
        <WigTryOn productId={product.id} variantId={currentVariant.id} onClose={() => setShowTryOn(false)} />
      )}
    </>
  )
}
