'use client'

import Head from 'next/head'
import Link from 'next/link'
import CanonicalLink from '@/components/CanonicalLink'
import Icon from '@/components/icon'
import UiIcon from '@/components/ui/UiIcon'
import OrderSteps from '@/components/order/OrderSteps'
import OrderItemImage from '@/components/order/OrderItemImage'
import { useCart } from '@/context/CartContext'
import { useTranslation } from '@/hooks/useTranslation'
import { CATEGORIES_URLS, CONTACTS, ROUTES } from '@/utils/constants'
import Price from '@/components/Price'
import { useDiscount } from '@/hooks/useDiscount'
import { PROMO_DISCOUNT_PERCENT } from '@/utils/discount'
import { formatPrice } from '@/utils/format'
import { getLocalizedField } from '@/utils/i18n'
import styles from '@/components/order/Order.module.css'

// TODO(redesign): promo codes are hidden until they are fixed — see REDESIGN_TODO.md
export default function CartPage() {
  const { cartItems, total, fullTotal, itemCount, isReady, removeFromCart, updateQuantity } = useCart()
  const { t, locale } = useTranslation()
  const { promo, discounted } = useDiscount()
  const money = (value) => `${formatPrice(value)} ${t('currency')}`

  return (
    <>
      <Head>
        <title>{t('meta.cartTitle')}</title>
        <meta name="robots" content="noindex, nofollow" />
      </Head>
      <CanonicalLink path="/cart" />

      <div className={`${styles.page} ds-container`}>
        <OrderSteps current="cart" />

        <header className={styles.head}>
          <h1 className={styles.title}>{t('cart.title')}</h1>
          {itemCount > 0 && <span className={styles.count}>{t('order.itemsCount', { count: itemCount })}</span>}
        </header>

        {!isReady ? (
          // the cart is read from the browser; wait for it instead of flashing "empty"
          <div className={styles.loading} aria-hidden="true" />
        ) : cartItems.length === 0 ? (
          <div className={styles.empty}>
            <span className="ds-icon-bubble"><UiIcon name="bag" size={22} /></span>
            <h2 className="t-headline-md">{t('order.emptyTitle')}</h2>
            <p className="t-body-md t-secondary">{t('order.emptyText')}</p>
            <div className={styles['empty-actions']}>
              <Link href={ROUTES.PRODUCTS} className="btn btn-primary">{t('order.toCatalog')}</Link>
              <Link href={ROUTES.FAVORITES} className="btn btn-light">
                <UiIcon name="heart" size={18} />
                {t('order.toFavorites')}
              </Link>
            </div>
          </div>
        ) : (
          <div className={styles.layout}>
            <ul className={styles.items}>
              {cartItems.map((item) => {
                const name = getLocalizedField(item, 'name', locale)
                const href = `/products/${CATEGORIES_URLS[item.category] || 'wigs'}/${item.product_id}`
                const colorName = getLocalizedField(item, 'color_display_name', locale)
                return (
                  <li key={item.id} className={styles.item}>
                    <Link href={href} className={styles['item-image']} tabIndex={-1} aria-hidden="true">
                      <OrderItemImage image={item.image} width={96} height={128} />
                    </Link>
                    <div className={styles['item-body']}>
                      <div className={styles['item-top']}>
                        <div>
                          <Link href={href} className={styles['item-name']}>{name}</Link>
                          {item.color && (
                            <p className={styles['item-meta']}>
                              {t('order.color', { color: colorName ? `${colorName} (${item.color})` : item.color })}
                            </p>
                          )}
                          <p className={styles['item-meta']}>{t('order.article', { article: item.article })}</p>
                        </div>
                        <button
                          type="button"
                          className={styles.remove}
                          onClick={() => removeFromCart(item.id)}
                          aria-label={t('order.removeItem', { name })}
                          title={t('order.remove')}
                        >
                          <UiIcon name="close" size={18} />
                        </button>
                      </div>
                      <div className={styles['item-bottom']}>
                        <div className={styles.quantity} role="group" aria-label={t('order.quantity')}>
                          <button type="button" onClick={() => updateQuantity(item.id, item.quantity - 1)} disabled={item.quantity <= 1} aria-label={t('order.decrease')}>
                            <UiIcon name="minus" size={16} />
                          </button>
                          <span aria-live="polite">{item.quantity}</span>
                          <button type="button" onClick={() => updateQuantity(item.id, Math.min(99, item.quantity + 1))} aria-label={t('order.increase')}>
                            <UiIcon name="plus" size={16} />
                          </button>
                        </div>
                        <div className={styles['item-price']}>
                          <strong><Price value={item.price} quantity={item.quantity} /></strong>
                          {item.quantity > 1 && <span>{t('order.perItem', { price: formatPrice(discounted(item.price)) })}</span>}
                        </div>
                      </div>
                    </div>
                  </li>
                )
              })}
            </ul>

            <aside className={styles.aside}>
              <div className={styles.summary}>
                <h2 className={styles['summary-title']}>{t('order.summary')}</h2>
                <dl className={styles.totals}>
                  <div>
                    <dt>{t('order.subtotal')} ({itemCount})</dt>
                    <dd>{money(fullTotal)}</dd>
                  </div>
                  {promo && (
                    <div>
                      <dt>{t('discount.label', { percent: PROMO_DISCOUNT_PERCENT })}</dt>
                      <dd>−{money(fullTotal - total)}</dd>
                    </div>
                  )}
                  <div>
                    <dt>{t('order.delivery')}</dt>
                    <dd className={styles.muted}>{t('order.deliveryValue')}</dd>
                  </div>
                  <div className={styles.grand}>
                    <dt>{t('order.total')}</dt>
                    <dd>{money(total)}</dd>
                  </div>
                </dl>
                <Link href="/checkout" className={`btn btn-primary btn-block ${styles['big-button']}`}>
                  {t('order.checkout')}
                  <UiIcon name="arrowRight" size={18} />
                </Link>
                <Link href={ROUTES.PRODUCTS} className={styles['text-link']}>{t('order.continue')}</Link>
              </div>

              <ul className={styles.benefits}>
                <li><UiIcon name="truck" size={20} /><span>{t('home.benefits.delivery.text')}</span></li>
                <li><UiIcon name="wallet" size={20} /><span>{t('home.benefits.payment.text')}</span></li>
                <li>
                  <UiIcon name="refresh" size={20} />
                  <span><Link href={ROUTES.RETURN}>{t('home.benefits.return.title')}</Link></span>
                </li>
              </ul>

              <div className={styles.help}>
                <p className="t-headline-sm">{t('catalog.helpTitle')}</p>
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
              </div>
            </aside>
          </div>
        )}
      </div>
    </>
  )
}
