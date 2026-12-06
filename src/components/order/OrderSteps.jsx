import { useTranslation } from '@/hooks/useTranslation'
import UiIcon from '../ui/UiIcon'
import styles from './Order.module.css'

const STEPS = ['cart', 'checkout', 'done']

// Кошик → Оформлення → Підтвердження; `current` is one of STEPS
export default function OrderSteps({ current }) {
  const { t } = useTranslation()
  const currentIndex = STEPS.indexOf(current)

  return (
    <ol className={styles.steps} aria-label={t('order.stepsLabel')}>
      {STEPS.map((step, index) => {
        const state = index < currentIndex ? 'done' : index === currentIndex ? 'current' : 'next'
        return (
          <li key={step} className={styles[`step-${state}`]} aria-current={state === 'current' ? 'step' : undefined}>
            <span className={styles['step-dot']} aria-hidden="true">
              {state === 'done' ? <UiIcon name="check" size={14} strokeWidth={2.5} /> : index + 1}
            </span>
            <span>{t(`order.steps.${step}`)}</span>
          </li>
        )
      })}
    </ol>
  )
}
