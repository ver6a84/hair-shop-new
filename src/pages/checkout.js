'use client'

import Head from 'next/head'
import Link from 'next/link'
import { useState } from 'react'
import CanonicalLink from '@/components/CanonicalLink'
import Icon from '@/components/icon'
import UiIcon from '@/components/ui/UiIcon'
import OrderSteps from '@/components/order/OrderSteps'
import OrderItemImage from '@/components/order/OrderItemImage'
import { useCart } from '@/context/CartContext'
import { useTranslation } from '@/hooks/useTranslation'
import { CONTACTS, ROUTES } from '@/utils/constants'
import Price from '@/components/Price'
import { useDiscount } from '@/hooks/useDiscount'
import { PROMO_DISCOUNT_PERCENT } from '@/utils/discount'
import { formatPrice } from '@/utils/format'
import { getLocalizedField } from '@/utils/i18n'
import styles from '@/components/order/Order.module.css'

const API_URL = 'https://api.perukytyt.com/api/checkout'
const FORM_ID = 'checkout-form'

export default function CheckoutPage() {
  const { cartItems, total, fullTotal, syncPrices, itemCount, isReady, clearCart } = useCart()
  const { t, locale } = useTranslation()
  const { promo, discounted } = useDiscount()
  const money = (value) => `${formatPrice(value)} ${t('currency')}`

  const [isSending, setIsSending] = useState(false)
  const [order, setOrder] = useState(null)
  const [error, setError] = useState(null)

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (isSending) return

    const form = e.target
    // the server prices the order itself: full prices are sent only to notice that they have changed
    const payload = {
      name: form.user_name.value.trim(),
      phone: form.user_phone.value.trim(),
      email: form.user_email.value.trim(),
      address: form.user_address.value.trim(),
      product_list: cartItems.map((item) => ({
        variant_id: item.variantId,
        name: item.name,
        article: item.article,
        color: item.color,
        quantity: item.quantity,
        price: item.price,
      })),
      notes: form.user_notes.value.trim(),
      promo,
    }

    setIsSending(true)
    setError(null)

    try {
      const res = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      if (res.status === 409) {
        const { items } = await res.json()
        syncPrices(items)
        setError(t('checkout.pricesChanged'))
        return
      }
      if (!res.ok) throw new Error(`checkout: ${res.status}`)
      const data = await res.json().catch(() => ({}))

      // keep what the customer saw (localized names, pictures) for the confirmation
      setOrder({
        ...payload,
        id: data.orderId || null,
        items: cartItems.map((item) => ({ ...item })),
        total: data.total ?? total,
      })
      clearCart()
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } catch (err) {
      console.error(err)
      setError(t('checkout.error'))
    } finally {
      setIsSending(false)
    }
  }

  const itemList = (items) => (
    <ul className={styles['mini-items']}>
      {items.map((item) => {
        const colorName = getLocalizedField(item, 'color_display_name', locale)
        return (
          <li key={item.id}>
            <OrderItemImage image={item.image} width={56} height={72} className={styles['mini-image']} />
            <div>
              <p className={styles['mini-name']}>{getLocalizedField(item, 'name', locale)}</p>
              <p className={styles['item-meta']}>{item.color && `${t('order.color', { color: colorName || item.color })} · `}{item.quantity} × {money(discounted(item.price))}</p>
            </div>
            <strong><Price value={item.price} quantity={item.quantity} /></strong>
          </li>
        )
      })}
    </ul>
  )

  const head = (title) => (
    <>
      <Head>
        <title>{title}</title>
        <meta name="robots" content="noindex, nofollow" />
      </Head>
      <CanonicalLink path="/checkout" />
    </>
  )

  if (order) {
    return (
      <>
        {head(t('meta.checkoutSuccessTitle'))}
        <div className={`${styles.page} ds-container`}>
          <OrderSteps current="done" />
          <div className={styles.success}>
            <span className={styles['success-icon']}><UiIcon name="check" size={32} strokeWidth={2.25} /></span>
            <h1 className={styles.title}>{t('checkout.thanks')}</h1>
            {order.id && <p className={styles['order-number']}>{t('order.orderNumber', { id: order.id })}</p>}
            <p className="t-body-md t-secondary">{t('checkout.willContact')}</p>

            <div className={styles['success-grid']}>
              <section className={styles.card}>
                <h2 className={styles['card-title']}>{t('checkout.details')}</h2>
                <dl className={styles.details}>
                  <div><dt>{t('checkout.name')}</dt><dd>{order.name}</dd></div>
                  <div><dt>{t('checkout.phone')}</dt><dd>{order.phone}</dd></div>
                  {order.email && <div><dt>Email</dt><dd>{order.email}</dd></div>}
                  <div><dt>{t('checkout.address')}</dt><dd>{order.address}</dd></div>
                  {order.notes && <div><dt>{t('checkout.comment')}</dt><dd>{order.notes}</dd></div>}
                </dl>
                {itemList(order.items)}
                <div className={`${styles.grand} ${styles['grand-row']}`}>
                  <span>{t('order.total')}</span>
                  <strong>{money(order.total)}</strong>
                </div>
              </section>

              <section className={styles.card}>
                <h2 className={styles['card-title']}>{t('order.nextTitle')}</h2>
                <ol className={styles.next}>
                  <li>{t('order.next1')}</li>
                  <li>{t('order.next2')}</li>
                  <li>{t('order.next3')}</li>
                </ol>
                <h3 className={styles['card-subtitle']}>{t('checkout.ourContacts')}</h3>
                <ul className={styles.contacts}>
                  {CONTACTS.phones.map((phone) => (
                    <li key={phone.href}><UiIcon name="phone" size={16} /><a href={phone.href}>{phone.label}</a></li>
                  ))}
                  <li><UiIcon name="send" size={16} /><a href={CONTACTS.telegram} target="_blank" rel="noopener noreferrer">Telegram</a></li>
                  <li><UiIcon name="chat" size={16} /><a href={CONTACTS.viber}>Viber</a></li>
                </ul>
              </section>
            </div>

            <Link href={ROUTES.PRODUCTS} className="btn btn-primary">{t('checkout.continueShopping')}</Link>
          </div>
        </div>
      </>
    )
  }

  return (
    <>
      {head(t('meta.checkoutTitle'))}
      <div className={`${styles.page} ds-container`}>
        <OrderSteps current="checkout" />

        <header className={styles.head}>
          <h1 className={styles.title}>{t('checkout.title')}</h1>
        </header>

        {!isReady ? (
          <div className={styles.loading} aria-hidden="true" />
        ) : cartItems.length === 0 ? (
          <div className={styles.empty}>
            <span className="ds-icon-bubble"><UiIcon name="bag" size={22} /></span>
            <h2 className="t-headline-md">{t('order.emptyTitle')}</h2>
            <p className="t-body-md t-secondary">{t('checkout.emptyCart')}</p>
            <div className={styles['empty-actions']}>
              <Link href={ROUTES.PRODUCTS} className="btn btn-primary">{t('checkout.toCatalog')}</Link>
            </div>
          </div>
        ) : (
          <div className={styles.layout}>
            <form id={FORM_ID} className={styles.form} onSubmit={handleSubmit} autoComplete="on">
              <section className={styles.card}>
                <h2 className={styles['section-title']}><span>1</span>{t('order.contactStep')}</h2>
                <div className={styles.fields}>
                  <label className={`${styles.field} ${styles['field-wide']}`}>
                    <span>{t('checkout.name')} <em aria-hidden="true">*</em></span>
                    <input type="text" name="user_name" placeholder={t('checkout.namePlaceholder')} autoComplete="name" required />
                  </label>
                  <label className={styles.field}>
                    <span>{t('checkout.phone')} <em aria-hidden="true">*</em></span>
                    <input type="tel" name="user_phone" placeholder="+380..." autoComplete="tel" inputMode="tel" required />
                  </label>
                  <label className={styles.field}>
                    <span>Email</span>
                    <input type="email" name="user_email" placeholder="example@gmail.com" autoComplete="email" />
                  </label>
                </div>
                <p className={styles['field-note']}>{t('order.requiredNote')}</p>
              </section>

              <section className={styles.card}>
                <h2 className={styles['section-title']}><span>2</span>{t('order.deliveryStep')}</h2>
                <label className={styles.field}>
                  <span>{t('checkout.address')} <em aria-hidden="true">*</em></span>
                  <input type="text" name="user_address" placeholder={t('checkout.addressPlaceholder')} autoComplete="street-address" required />
                </label>
                <p className={styles.info}>
                  <UiIcon name="truck" size={20} />
                  <span>
                    {t('checkout.deliveryText')}{' '}
                    <Link href={ROUTES.DELIVERY}>{t('checkout.deliveryMore')}</Link>
                  </span>
                </p>
              </section>

              <section className={styles.card}>
                <h2 className={styles['section-title']}><span>3</span>{t('order.paymentStep')}</h2>
                <ul className={styles.payment}>
                  <li><UiIcon name="wallet" size={20} /><span>{t('checkout.paymentCod')}</span></li>
                  <li><UiIcon name="check" size={20} /><span>{t('checkout.paymentCard')}</span></li>
                </ul>
                <p className={styles['field-note']}>{t('checkout.hint')}</p>
              </section>

              <section className={styles.card}>
                <h2 className={styles['section-title']}><span>4</span>{t('order.noteStep')}</h2>
                <label className={styles.field}>
                  <span className="visually-hidden">{t('checkout.notes')}</span>
                  <textarea name="user_notes" rows={3} placeholder={t('checkout.notesPlaceholder')} />
                </label>
              </section>

              {/* on phones the button sits under the form; on wide screens it is in the summary */}
              <div className={styles['form-submit']}>
                {error && <p className={styles.error} role="alert">{error}</p>}
                <button type="submit" className={`btn btn-primary btn-block ${styles['big-button']}`} disabled={isSending}>
                  {isSending ? t('checkout.sending') : `${t('checkout.submit')} · ${money(total)}`}
                </button>
                <Consent t={t} />
              </div>
            </form>

            <aside className={`${styles.aside} ${styles['checkout-aside']}`}>
              <div className={styles.summary}>
                <div className={styles['summary-head']}>
                  <h2 className={styles['summary-title']}>{t('checkout.yourOrder')}</h2>
                  <Link href={ROUTES.CART} className={styles['text-link']}>{t('order.backToCart')}</Link>
                </div>
                {itemList(cartItems)}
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
                <div className={styles['summary-submit']}>
                  {error && <p className={styles.error} role="alert">{error}</p>}
                  <button type="submit" form={FORM_ID} className={`btn btn-primary btn-block ${styles['big-button']}`} disabled={isSending}>
                    {isSending ? t('checkout.sending') : t('checkout.submit')}
                  </button>
                  <Consent t={t} />
                </div>
              </div>

              <div className={`${styles.help} ${styles['checkout-help']}`}>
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

function Consent({ t }) {
  return (
    <p className={styles.consent}>
      {t('checkout.consentPrefix')}{' '}
      <Link href={ROUTES.RETURN}>{t('checkout.consentReturn')}</Link>,{' '}
      <Link href={ROUTES.OFERTA}>{t('checkout.consentOffer')}</Link> {t('checkout.consentAnd')}{' '}
      <Link href={ROUTES.PRIVACY}>{t('checkout.consentPrivacy')}</Link>.
    </p>
  )
}
