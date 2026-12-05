import Link from 'next/link'
import { useRouter } from 'next/router'
import { LOCALES, RU_LOCALE_READY } from '@/utils/constants'
import { useTranslation } from '@/hooks/useTranslation'
import styles from './LanguageToggle.module.css'

const LANGUAGES = [
  { locale: LOCALES.UK, label: 'UA', name: 'Українська' },
  { locale: LOCALES.RU, label: 'RU', name: 'Русский' },
]

// both links always render, so search engines see each language version from every page
export default function LanguageToggle({ className = '' }) {
  const { asPath } = useRouter()
  const { t, locale } = useTranslation()

  if (!RU_LOCALE_READY) return null

  return (
    <nav className={`${styles.toggle} ${className}`} aria-label={t('header.language')}>
      {LANGUAGES.map((language, index) => (
        <span key={language.locale} className={styles.item}>
          {index > 0 && <span className={styles.divider} aria-hidden="true">|</span>}
          <Link
            href={asPath}
            locale={language.locale}
            hrefLang={language.locale}
            title={language.name}
            className={language.locale === locale ? styles.active : styles.link}
            aria-current={language.locale === locale ? 'true' : undefined}
          >
            {language.label}
          </Link>
        </span>
      ))}
    </nav>
  )
}
