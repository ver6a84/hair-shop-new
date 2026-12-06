import { useMemo, useState } from 'react'
import { useTranslation } from '@/hooks/useTranslation'
import UiIcon from '../ui/UiIcon'
import styles from './Info.module.css'

// markings: [{ mark, text }]; colors: [{ code, name, notes: [] }]; titles: the two contents entries
export default function ColorGuide({ markings, colors, titles }) {
  const { t } = useTranslation()
  const [query, setQuery] = useState('')

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return colors
    return colors.filter((color) => `${color.code} ${color.name}`.toLowerCase().includes(q))
  }, [colors, query])

  return (
    <>
      <section id={titles[0].id}>
        <h2>{titles[0].title}</h2>
        <dl className={styles.markings}>
          {markings.map((item) => (
            <div key={item.mark}>
              <dt>{item.mark}</dt>
              <dd>{item.text}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section id={titles[1].id}>
        <div className={styles['shades-head']}>
          <h2>{titles[1].title}</h2>
          <label className={styles['color-search']}>
            <UiIcon name="search" size={18} />
            <span className="visually-hidden">{t('info.colorFilterLabel')}</span>
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t('info.colorFilter')}
            />
          </label>
        </div>
        <p className={styles['shades-count']} aria-live="polite">{t('info.colorCount', { count: shown.length })}</p>

        {shown.length > 0 ? (
          <ul className={styles.shades}>
            {shown.map((color) => (
              <li key={color.code}>
                <p className={styles['shade-code']}>{color.code}</p>
                <h3>{color.name}</h3>
                <ul>
                  {color.notes.map((note) => <li key={note}>{note}</li>)}
                </ul>
              </li>
            ))}
          </ul>
        ) : (
          <p className={styles.callout}>{t('info.colorEmpty')}</p>
        )}
      </section>
    </>
  )
}
