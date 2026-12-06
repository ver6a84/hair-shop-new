import Head from 'next/head'
import CanonicalLink from '@/components/CanonicalLink'
import Breadcrumb from '@/components/BreadCrumb'
import Icon from '@/components/icon'
import UiIcon from '@/components/ui/UiIcon'
import StoreSection from '@/components/home/StoreSection'
import ContactForm from '@/components/info/ContactForm'
import { CONTACTS } from '@/utils/constants'
import { useTranslation } from '@/hooks/useTranslation'
import info from '@/components/info/Info.module.css'
import styles from '@/components/info/Contact.module.css'

export default function Contact() {
  const { t } = useTranslation()

  const cards = [
    {
      key: 'phone',
      icon: <UiIcon name="phone" size={22} />,
      title: t('contact.phone'),
      links: CONTACTS.phones.map((phone) => ({ href: phone.href, label: phone.label })),
      note: t('contactPage.phoneNote'),
    },
    {
      key: 'telegram',
      icon: <Icon name="telegram" size={24} alt="" />,
      title: 'Telegram',
      links: [{ href: CONTACTS.telegram, label: '@perukytut', external: true }],
      note: t('contactPage.messengerNote'),
    },
    {
      key: 'viber',
      icon: <Icon name="viber" size={24} alt="" />,
      title: 'Viber',
      links: [{ href: CONTACTS.viber, label: CONTACTS.phones[0].label }],
      note: t('contactPage.messengerNote'),
    },
    {
      key: 'email',
      icon: <UiIcon name="send" size={22} />,
      title: 'Email',
      links: [{ href: `mailto:${CONTACTS.email}`, label: CONTACTS.email }],
    },
  ]

  return (
    <>
      <Head>
        <title>{t('meta.contactTitle')}</title>
        <meta name="description" key="description" content={t('contactPage.description')} />
      </Head>
      <CanonicalLink path="/contact" />

      <div className={`${info.page} ds-container`}>
        <Breadcrumb items={[{ label: t('contact.title') }]} />

        <header className={info.hero}>
          <span className="t-eyebrow">{t('contactPage.eyebrow')}</span>
          <h1 className={info.title}>{t('contact.title')}</h1>
          <p className={info.intro}>{t('contactPage.intro')}</p>
        </header>

        <ul className={styles.cards}>
          {cards.map((card) => (
            <li key={card.key} className={styles.card}>
              <span className={styles['card-icon']}>{card.icon}</span>
              <h2 className={styles['card-title']}>{card.title}</h2>
              {card.links.map((link) => (
                <a
                  key={link.href + link.label}
                  href={link.href}
                  className={styles['card-link']}
                  {...(link.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                >
                  {link.label}
                </a>
              ))}
              {card.note && <p className={styles['card-note']}>{card.note}</p>}
            </li>
          ))}
        </ul>

        <div className={styles.split}>
          <ContactForm />

          <aside className={styles.side}>
            <div className={styles.card}>
              <h2 className={styles['card-title']}>{t('contact.seller')}</h2>
              <p className={styles['card-text']}>{t('contact.sellerName')}</p>
              <p className={styles['card-note']}>{t('contact.sellerCode')}</p>
            </div>
            <div className={styles.card}>
              <h2 className={styles['card-title']}>{t('contactPage.social')}</h2>
              <div className={styles.social}>
                <a href={CONTACTS.instagram} target="_blank" rel="noopener noreferrer" className="btn btn-light btn-sm">
                  <Icon name="instagram" size={18} alt="" />
                  Instagram
                </a>
                <a href={CONTACTS.facebook} target="_blank" rel="noopener noreferrer" className="btn btn-light btn-sm">
                  <Icon name="facebook" size={18} alt="" />
                  Facebook
                </a>
              </div>
            </div>
          </aside>
        </div>
      </div>

      <StoreSection />
    </>
  )
}
