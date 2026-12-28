import Link from 'next/link'
import { CONTACTS, ROUTES } from '@/utils/constants'
import { useTranslation } from '@/hooks/useTranslation'
import UiIcon from '../ui/UiIcon'
import styles from './Home.module.css'

const BADGES = [
  { icon: 'store', key: 'badgeStore' },
  { icon: 'truck', key: 'badgeDelivery' },
  { icon: 'wallet', key: 'badgePayment' },
  { icon: 'camera', key: 'badgeTryOn', href: ROUTES.TRY_ON },
]

export default function HomeHero() {
  const { t } = useTranslation()

  return (
    <section className={styles.hero}>
      <div className={`${styles['hero-grid']} ds-container`}>
        <div className={styles['hero-text']}>
          <span className={styles.pill}>
            <UiIcon name="sparkle" size={16} />
            {t('home.hero.eyebrow')}
          </span>

          <div className={styles['hero-heading']}>
            <span className={styles.script}>{t('header.storeName')}</span>
            <h1 className="t-headline-xl">{t('home.hero.title')}</h1>
            <p className="t-body-lg t-secondary">{t('home.hero.text')}</p>
          </div>

          <div className={styles['hero-actions']}>
            <Link href={ROUTES.PRODUCTS} className="btn btn-primary">
              <UiIcon name="grid" size={20} />
              {t('home.hero.toCatalog')}
            </Link>
            <a href={CONTACTS.telegram} target="_blank" rel="noopener noreferrer" className="btn btn-soft">
              <UiIcon name="camera" size={20} />
              {t('home.hero.byPhoto')}
            </a>
          </div>

          <ul className={styles.badges}>
            {BADGES.map((badge) => (
              <li key={badge.key} className={styles.badge}>
                <UiIcon name={badge.icon} size={20} />
                {badge.href
                  ? <Link href={badge.href}>{t(`home.hero.${badge.key}`)}</Link>
                  : <span>{t(`home.hero.${badge.key}`)}</span>}
              </li>
            ))}
          </ul>
        </div>

        <div className={styles['hero-visual']}>
          <div className={styles['hero-photo']}>
            {/* TODO(redesign): a new hero photo would fit the design better — see REDESIGN_TODO.md */}
            <img
              src="/hero_image.webp"
              srcSet="/hero_image_mob.webp 640w, /hero_image.webp 1920w"
              sizes="(max-width: 1024px) 100vw, 640px"
              alt={t('home.heroAlt')}
              width={1920}
              height={1080}
              fetchPriority="high"
            />
            <div className={styles['hero-caption']}>
              <span className="t-eyebrow">{t('home.hero.captionEyebrow')}</span>
              <p>{t('home.hero.caption')}</p>
            </div>
          </div>

          <div className={styles['hero-card']}>
            <span className={styles['hero-card-icon']}>
              <UiIcon name="store" size={24} />
            </span>
            <div>
              <p className="t-headline-sm">{t('home.hero.storeTitle')}</p>
              <p className="t-body-sm t-muted">{t('home.hero.storeText')}</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
