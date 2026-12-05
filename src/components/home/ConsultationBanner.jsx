import { CONTACTS } from '@/utils/constants'
import { useTranslation } from '@/hooks/useTranslation'
import UiIcon from '../ui/UiIcon'
import styles from './Home.module.css'

export default function ConsultationBanner() {
  const { t } = useTranslation()

  return (
    <section className="ds-section">
      <div className="ds-container">
        <div className={styles.consult}>
          <div className={styles['consult-content']}>
            <span className={styles['consult-pill']}>{t('home.consult.eyebrow')}</span>
            <h2 className={`t-headline-lg ${styles['consult-title']}`}>{t('home.consult.title')}</h2>
            <p className={`t-body-md ${styles['consult-text']}`}>{t('home.consult.text')}</p>
            <div className={styles['consult-actions']}>
              <a href={CONTACTS.telegram} target="_blank" rel="noopener noreferrer" className="btn btn-light">
                <UiIcon name="send" size={20} className={styles['consult-icon']} />
                {t('home.consult.telegram')}
              </a>
              <a href={CONTACTS.viber} className={`btn ${styles['consult-viber']}`}>
                <UiIcon name="chat" size={20} />
                {t('home.consult.viber')}
              </a>
              <span className={`t-body-sm ${styles['consult-note']}`}>{t('home.consult.note')}</span>
            </div>
          </div>
          <svg className={styles['consult-shape']} viewBox="0 0 400 400" aria-hidden="true">
            <path d="M120,40 C190,20 280,60 310,130 C340,200 320,310 240,360 C160,410 70,360 40,280 C10,200 50,60 120,40 Z" />
          </svg>
        </div>
      </div>
    </section>
  )
}
