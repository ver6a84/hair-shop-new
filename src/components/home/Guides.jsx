import Link from 'next/link'
import { ROUTES } from '@/utils/constants'
import { useTranslation } from '@/hooks/useTranslation'
import UiIcon from '../ui/UiIcon'
import styles from './Home.module.css'

const GUIDES = [
  { key: 'care', href: ROUTES.CARE, image: '/care.webp', width: 768, height: 512, alt: 'home.careAlt' },
  { key: 'colors', href: ROUTES.COLORS, image: '/WigsColors.webp', width: 1536, height: 1024, alt: 'home.colorsAlt' },
  { key: 'shine', href: ROUTES.SHINE_SPRAY, image: '/shine-spray.webp', width: 768, height: 1024, alt: 'home.shineAlt' },
]

export default function Guides() {
  const { t } = useTranslation()

  return (
    <section className={`ds-section ${styles.guides}`}>
      <div className="ds-container">
        <div className="ds-section-head ds-section-head--center">
          <div>
            <span className="t-eyebrow">{t('home.guides.eyebrow')}</span>
            <h2 className="t-headline-lg">{t('home.guides.title')}</h2>
          </div>
          <p className="t-body-md t-secondary">{t('home.guides.text')}</p>
        </div>

        <div className={styles['guides-grid']}>
          {GUIDES.map((guide) => (
            <Link key={guide.key} href={guide.href} className={styles.guide}>
              <img src={guide.image} alt={t(guide.alt)} width={guide.width} height={guide.height} loading="lazy" />
              <div className={styles['guide-shade']} />
              <div className={styles['guide-content']}>
                <span className={styles['guide-tag']}>{t(`home.guides.${guide.key}.tag`)}</span>
                <h3 className={`t-headline-md ${styles['guide-title']}`}>{t(`home.guides.${guide.key}.title`)}</h3>
                <p className={`t-body-sm ${styles['guide-text']}`}>{t(`home.guides.${guide.key}.text`)}</p>
                <span className={styles['guide-button']}>
                  {t('home.more')}
                  <UiIcon name="arrowRight" size={16} />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}
