'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'
import { HAIR_LENGTHS } from '@/utils/constants'
import { useTranslation } from '@/hooks/useTranslation'
import ProductCard from '../ProductCard'
import UiIcon from '../ui/UiIcon'
import styles from './Home.module.css'

const ALL = 'ALL'

const lengthKey = (length) =>
  Object.keys(HAIR_LENGTHS).find((key) => length >= HAIR_LENGTHS[key][0] && length <= HAIR_LENGTHS[key][1])

// the hand-picked best sellers (LIDER_IDS), filtered by length on the page
export default function Bestsellers({ products = [] }) {
  const { t } = useTranslation()
  const [filter, setFilter] = useState(ALL)

  // only lengths that have at least one product get a chip
  const chips = useMemo(() => {
    const present = new Set(products.map((product) => lengthKey(product.length)).filter(Boolean))
    return [ALL, ...Object.keys(HAIR_LENGTHS).filter((key) => present.has(key))]
  }, [products])

  const visible = filter === ALL ? products : products.filter((product) => lengthKey(product.length) === filter)

  if (!products.length) return null

  return (
    <section className={`ds-section ${styles.bestsellers}`}>
      <div className="ds-container">
        <div className="ds-section-head">
          <div>
            <span className="t-eyebrow">{t('home.bestsellers.eyebrow')}</span>
            <h2 className="t-headline-lg">{t('home.liders')}</h2>
          </div>
          {chips.length > 2 && (
            <div className={styles.chips} role="group" aria-label={t('home.bestsellers.filterLabel')}>
              {chips.map((chip) => (
                <button
                  key={chip}
                  type="button"
                  className={`${styles.chip} ${filter === chip ? styles['chip-active'] : ''}`}
                  onClick={() => setFilter(chip)}
                  aria-pressed={filter === chip}
                >
                  {chip === ALL ? t('home.bestsellers.all') : t(`home.bestsellers.lengths.${chip}`)}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className={`${styles['products-row']} ds-container`}>
        {visible.map((product) => (
          <ProductCard key={product.id} product={product} className={styles['products-item']} />
        ))}
      </div>

      <div className={`${styles['section-action']} ds-container`}>
        <Link href="/products/wigs" className="btn btn-soft">
          {t('home.bestsellers.viewAll')}
          <UiIcon name="arrowRight" size={18} />
        </Link>
      </div>
    </section>
  )
}
