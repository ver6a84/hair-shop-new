import Link from 'next/link'
import { ROUTES } from '@/utils/constants'
import { useTranslation } from '@/hooks/useTranslation'
import UiIcon from '../ui/UiIcon'
import styles from './Home.module.css'

// only facts the shop already states on its delivery, checkout and return pages
const BENEFITS = [
  { key: 'delivery', icon: 'truck', href: ROUTES.DELIVERY },
  { key: 'payment', icon: 'wallet', href: ROUTES.DELIVERY },
  { key: 'return', icon: 'refresh', href: ROUTES.RETURN },
]

export default function Benefits() {
  const { t } = useTranslation()

  return (
    <section className={styles.benefits}>
      <div className={`${styles['benefits-grid']} ds-container`}>
        {BENEFITS.map((benefit) => (
          <Link key={benefit.key} href={benefit.href} className={styles.benefit}>
            <span className={styles['benefit-icon']}>
              <UiIcon name={benefit.icon} size={24} />
            </span>
            <div>
              <h3 className="t-headline-sm">{t(`home.benefits.${benefit.key}.title`)}</h3>
              <p className="t-body-sm t-secondary">{t(`home.benefits.${benefit.key}.text`)}</p>
            </div>
          </Link>
        ))}
      </div>
    </section>
  )
}
