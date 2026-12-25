import { useDiscount } from '@/hooks/useDiscount'
import { useTranslation } from '@/hooks/useTranslation'
import { formatPrice } from '@/utils/format'

// full price in, what the customer pays out; with a partner discount the full price is crossed out
export default function Price({ value, quantity = 1, oldClassName = '' }) {
  const { promo, discounted } = useDiscount()
  const { t } = useTranslation()

  return (
    <>
      {promo && (
        <>
          <s className={`price-old ${oldClassName}`}>
            <span className="visually-hidden">{t('discount.oldPrice')} </span>
            {formatPrice(value * quantity)} {t('currency')}
          </s>{' '}
        </>
      )}
      {formatPrice(discounted(value) * quantity)} {t('currency')}
    </>
  )
}
