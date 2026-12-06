import Head from 'next/head'
import Link from 'next/link'
import CanonicalLink from '@/components/CanonicalLink'
import Breadcrumb from '@/components/BreadCrumb'
import Icon from '@/components/icon'
import UiIcon from '@/components/ui/UiIcon'
import ConsultationBanner from '@/components/home/ConsultationBanner'
import { CONTACTS, ROUTES } from '@/utils/constants'
import { useTranslation } from '@/hooks/useTranslation'
import styles from './Info.module.css'

// Shared layout of the text pages (about, delivery, return, care, guides, legal):
// breadcrumb, title, then the text with a contents list and help/store cards beside it.
export default function InfoPage({
  path,
  meta,
  eyebrow,
  title,
  intro,
  toc = [],
  aside = true,
  banner = true,
  head = null,
  after = null,
  children,
}) {
  const { t } = useTranslation()

  return (
    <>
      <Head>
        <title>{meta.title}</title>
        {meta.description && <meta name="description" key="description" content={meta.description} />}
        {head}
      </Head>
      <CanonicalLink path={path} />

      <div className={`${styles.page} ds-container`}>
        <Breadcrumb items={[{ label: title }]} />

        <header className={styles.hero}>
          {eyebrow && <span className="t-eyebrow">{eyebrow}</span>}
          <h1 className={styles.title}>{title}</h1>
          {intro && <p className={styles.intro}>{intro}</p>}
        </header>

        <div className={`${styles.layout} ${aside ? '' : styles['layout-single']}`}>
          <article className={styles.article}>
            {toc.length > 1 && (
              <details className={styles['toc-mobile']}>
                <summary>
                  <UiIcon name="menu" size={18} />
                  {t('info.toc')}
                  <UiIcon name="chevronDown" size={18} className={styles['toc-chevron']} />
                </summary>
                <TocList toc={toc} />
              </details>
            )}
            <div className={styles.prose}>{children}</div>
          </article>

          {aside && (
            <aside className={styles.aside}>
              {toc.length > 1 && (
                <nav className={`${styles.card} ${styles['toc-desktop']}`} aria-label={t('info.toc')}>
                  <p className={styles['card-title']}>{t('info.toc')}</p>
                  <TocList toc={toc} />
                </nav>
              )}

              <div className={`${styles.card} ${styles.help}`}>
                <p className={styles['card-title']}>{t('info.helpTitle')}</p>
                <p className={styles['card-text']}>{t('info.helpText')}</p>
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
                <a href={CONTACTS.phones[0].href} className={styles['help-phone']}>
                  <UiIcon name="phone" size={16} />
                  {CONTACTS.phones[0].label}
                </a>
              </div>

              <div className={styles.card}>
                <p className={styles['card-title']}>{t('home.store.eyebrow')}</p>
                <ul className={styles['store-list']}>
                  <li><UiIcon name="pin" size={18} /><span>{t('home.store.address')}<br /><small>{t('home.store.addressNote')}</small></span></li>
                  <li><UiIcon name="clock" size={18} /><span>{t('home.store.schedule')}<br /><small>{t('home.store.dayOff')}</small></span></li>
                </ul>
                <div className={styles['store-links']}>
                  <a href={CONTACTS.mapsPlace} target="_blank" rel="noopener noreferrer" className={styles['text-link']}>
                    {t('info.route')}
                  </a>
                  <Link href={ROUTES.CONTACT} className={styles['text-link']}>{t('info.allContacts')}</Link>
                </div>
              </div>
            </aside>
          )}
        </div>
      </div>

      {after}
      {banner && <ConsultationBanner />}
    </>
  )
}

function TocList({ toc }) {
  return (
    <ol className={styles.toc}>
      {toc.map((item, index) => (
        <li key={item.id}>
          <a href={`#${item.id}`}>
            <span>{String(index + 1).padStart(2, '0')}</span>
            {item.title}
          </a>
        </li>
      ))}
    </ol>
  )
}
