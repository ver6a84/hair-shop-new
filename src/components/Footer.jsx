import Link from 'next/link'
import styles from './Footer.module.css'
import Icon from './icon'
import UiIcon from './ui/UiIcon'
import { CONTACTS, ROUTES } from '@/utils/constants'
import { useTranslation } from '@/hooks/useTranslation'

const PRODUCT_LINKS = [
  { href: '/products/wigs?type=1', key: 'wigsNatural' },
  { href: '/products/wigs?type=2', key: 'wigsSynthetic' },
  { href: '/products/tails', key: 'tails' },
  { href: '/products/toppers', key: 'toppers' },
  { href: '/products/accessories', key: 'accessories' },
]

const HELP_LINKS = [
  { href: ROUTES.HOW_TO_CHOOSE, key: 'howToChoose' },
  { href: ROUTES.TRY_ON, key: 'tryOn' },
  { href: ROUTES.SAVE_ON_WIGS, key: 'saveOnWigs' },
  { href: ROUTES.DELIVERY, key: 'delivery' },
  { href: ROUTES.RETURN, key: 'return' },
  { href: ROUTES.OFERTA, key: 'oferta' },
  { href: ROUTES.PRIVACY, key: 'privacy' },
  { href: ROUTES.ABOUT, key: 'about' },
]

const SOCIALS = [
  { href: CONTACTS.telegram, icon: 'telegram', label: 'Telegram', external: true },
  { href: CONTACTS.viber, icon: 'viber', label: 'Viber' },
  { href: CONTACTS.instagram, icon: 'instagram', label: 'Instagram', external: true },
  { href: CONTACTS.facebook, icon: 'facebook', label: 'Facebook', external: true },
  { href: `mailto:${CONTACTS.email}`, icon: 'mail', label: 'Email' },
]

export default function Footer() {
  const { t } = useTranslation()

  return (
    <footer className={styles.footer}>
      <div className={`${styles.grid} ds-container`}>
        <div className={styles.brand}>
          <Link href="/" className={styles.logo}>
            <img src="/logo.webp" alt="" width={36} height={36} loading="lazy" />
            <span>{t('header.storeName')}</span>
          </Link>
          <p className={styles.about}>{t('footer.brand')}</p>
          <div className={styles.socials}>
            {SOCIALS.map((social) => (
              <a
                key={social.label}
                href={social.href}
                title={social.label}
                aria-label={social.label}
                {...(social.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
              >
                <Icon name={social.icon} size={20} alt="" />
              </a>
            ))}
          </div>
        </div>

        <nav className={styles.column} aria-label={t('footer.ourProducts')}>
          <h3 className={styles.title}>{t('footer.ourProducts')}</h3>
          <ul>
            {PRODUCT_LINKS.map((link) => (
              <li key={link.href}>
                <Link href={link.href}>{t(`footer.products.${link.key}`)}</Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav className={styles.column} aria-label={t('footer.help')}>
          <h3 className={styles.title}>{t('footer.help')}</h3>
          <ul>
            {HELP_LINKS.map((link) => (
              <li key={link.href}>
                <Link href={link.href}>{t(`footer.${link.key}`)}</Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className={styles.column}>
          <h3 className={styles.title}>{t('footer.contacts')}</h3>
          <ul className={styles.contacts}>
            {CONTACTS.phones.map((phone) => (
              <li key={phone.href}>
                <UiIcon name="phone" size={16} />
                <a href={phone.href}>{phone.label}</a>
              </li>
            ))}
            <li>
              <UiIcon name="pin" size={16} />
              <a href={CONTACTS.mapsPlace} target="_blank" rel="noopener noreferrer">
                {t('footer.address')}
              </a>
            </li>
            <li>
              <UiIcon name="clock" size={16} />
              <span>{t('footer.schedule')}</span>
            </li>
          </ul>
          <p className={styles.hours}>{t('footer.dailyHours')}</p>
          <Link href={ROUTES.CONTACT_US} className="btn btn-light btn-sm">
            {t('footer.writeUs')}
          </Link>
        </div>
      </div>

      <div className={`${styles.bottom} ds-container`}>
        <p>
          {t('footer.copyright', { year: new Date().getFullYear() })} {t('footer.seller')}
        </p>
        <div className={styles['bottom-links']}>
          <Link href={ROUTES.OFERTA}>{t('footer.ofertaShort')}</Link>
          <span aria-hidden="true">•</span>
          <Link href={ROUTES.PRIVACY}>{t('footer.privacyShort')}</Link>
        </div>
      </div>
    </footer>
  )
}
