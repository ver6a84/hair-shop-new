import { CONTACTS } from '@/utils/constants'
import { useTranslation } from '@/hooks/useTranslation'
import UiIcon from '../ui/UiIcon'
import styles from './Home.module.css'

export default function StoreSection() {
  const { t } = useTranslation()

  return (
    <section className="ds-section" id="store">
      <div className={`${styles.store} ds-container`}>
        <div className={styles['store-info']}>
          <div>
            <span className="t-eyebrow">{t('home.store.eyebrow')}</span>
            <h2 className="t-headline-md">{t('home.store.title')}</h2>
            <p className="t-body-sm t-secondary">{t('home.store.text')}</p>
          </div>

          <ul className={styles['store-list']}>
            <li>
              <span className="ds-icon-bubble"><UiIcon name="pin" size={20} /></span>
              <div>
                <p className="t-headline-sm">{t('home.store.addressTitle')}</p>
                <p className="t-body-sm t-secondary">{t('home.store.address')}</p>
                <p className="t-label-sm t-muted">{t('home.store.addressNote')}</p>
              </div>
            </li>
            <li>
              <span className="ds-icon-bubble"><UiIcon name="clock" size={20} /></span>
              <div>
                <p className="t-headline-sm">{t('home.store.scheduleTitle')}</p>
                <p className="t-body-sm t-secondary">{t('home.store.schedule')}</p>
                <p className={`t-label-sm ${styles['store-closed']}`}>{t('home.store.dayOff')}</p>
              </div>
            </li>
            <li>
              <span className="ds-icon-bubble"><UiIcon name="phone" size={20} /></span>
              <div>
                <p className="t-headline-sm">{t('home.store.phonesTitle')}</p>
                {CONTACTS.phones.map((phone) => (
                  <a key={phone.href} href={phone.href} className={styles['store-phone']}>
                    {phone.label}
                  </a>
                ))}
                <p className="t-label-sm t-muted">{t('footer.dailyHours')}</p>
              </div>
            </li>
          </ul>

          <a href={CONTACTS.phones[0].href} className={`btn btn-primary btn-block ${styles['store-call']}`}>
            <UiIcon name="phone" size={20} />
            {t('home.store.call')}
          </a>
        </div>

        <div className={styles['store-map']}>
          <iframe
            src={CONTACTS.mapsEmbed}
            title={t('home.store.mapTitle')}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            allowFullScreen
          />
          <div className={styles['map-card']}>
            <UiIcon name="pin" size={24} className={styles['map-card-icon']} />
            <div>
              <p className="t-label-md">{t('home.store.mapCardTitle')}</p>
              <p className="t-body-sm t-muted">{t('home.store.mapCardText')}</p>
            </div>
            <a href={CONTACTS.mapsPlace} target="_blank" rel="noopener noreferrer" className={styles['map-route']}>
              <UiIcon name="directions" size={16} />
              {t('home.store.route')}
            </a>
          </div>
        </div>
      </div>
    </section>
  )
}
