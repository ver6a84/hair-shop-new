'use client'

import { useEffect, useRef, useState } from 'react'
import { useFilters } from '@/context'
import { CONTACTS } from '@/utils/constants'
import { useTranslation } from '@/hooks/useTranslation'
import UiIcon from '../ui/UiIcon'
import Icon from '../icon'
import styles from './Catalog.module.css'

const LENGTHS = ['SHORT', 'MEDIUM', 'LONG']
const TYPES = [1, 2] // natural, synthetic
const MAX_PRICE = 99999

const toPriceInput = (raw) => {
  if (raw === '') return ''
  const value = Math.floor(Number(raw))
  if (!Number.isFinite(value) || value < 0) return null
  return Math.min(value, MAX_PRICE)
}

// Desktop: a sidebar next to the products. Below 1024px: a panel that slides up from the bottom.
export default function CatalogFilters({ totalProducts, hasHairFilters }) {
  const {
    selectedType,
    selectedLength,
    minPrice,
    maxPrice,
    isFiltersOpen,
    toggleType,
    toggleLength,
    applyPriceFilter,
    clearFilters,
    closeFiltersPanel,
  } = useFilters()
  const { t } = useTranslation()
  const closeRef = useRef(null)

  const [localMin, setLocalMin] = useState(minPrice)
  const [localMax, setLocalMax] = useState(maxPrice)

  useEffect(() => {
    setLocalMin(minPrice)
    setLocalMax(maxPrice)
  }, [minPrice, maxPrice])

  useEffect(() => {
    if (!isFiltersOpen) return undefined
    closeRef.current?.focus()
    const onKey = (event) => {
      if (event.key === 'Escape') closeFiltersPanel()
    }
    // the panel exists only below 1024px: close it if the window grows past that
    const wide = window.matchMedia('(min-width: 1024px)')
    const onWide = () => wide.matches && closeFiltersPanel()
    document.addEventListener('keydown', onKey)
    wide.addEventListener('change', onWide)
    return () => {
      document.removeEventListener('keydown', onKey)
      wide.removeEventListener('change', onWide)
    }
  }, [isFiltersOpen, closeFiltersPanel])

  // leaving the catalog with the panel open would keep the page scroll locked
  useEffect(() => closeFiltersPanel, [closeFiltersPanel])

  const hasFilters = selectedType.length > 0 || selectedLength.length > 0 || Boolean(minPrice) || Boolean(maxPrice)

  const submitPrice = (event) => {
    event.preventDefault()
    let min = localMin
    let max = localMax
    // swap if typed the wrong way round
    if (min !== '' && max !== '' && Number(min) > Number(max)) [min, max] = [max, min]
    applyPriceFilter(min, max)
  }

  return (
    <>
      <div
        className={`${styles.backdrop} ${isFiltersOpen ? styles['backdrop-open'] : ''}`}
        onClick={closeFiltersPanel}
        aria-hidden="true"
      />

      <aside
        id="catalog-filters"
        className={`${styles.filters} ${isFiltersOpen ? styles['filters-open'] : ''}`}
        aria-label={t('catalog.filters')}
      >
        <div className={styles['filters-head']}>
          <h2 className={styles['filters-title']}>
            <UiIcon name="sliders" size={20} />
            {t('catalog.filters')}
          </h2>
          {hasFilters && (
            <button type="button" className={styles['link-button']} onClick={clearFilters}>
              {t('catalog.resetAll')}
            </button>
          )}
          <button
            ref={closeRef}
            type="button"
            className={styles['sheet-close']}
            onClick={closeFiltersPanel}
            aria-label={t('catalog.close')}
          >
            <UiIcon name="close" size={20} />
          </button>
        </div>

        <div className={styles['filters-body']}>
          {hasHairFilters && (
            <fieldset className={styles.group}>
              <legend className={styles['group-title']}>{t('catalog.hairType')}</legend>
              {TYPES.map((type) => (
                <label key={type} className={styles.check}>
                  <input
                    type="checkbox"
                    checked={selectedType.includes(String(type))}
                    onChange={() => toggleType(type)}
                  />
                  <span>{t(`catalog.types.${type}`)}</span>
                </label>
              ))}
            </fieldset>
          )}

          {hasHairFilters && (
            <fieldset className={styles.group}>
              <legend className={styles['group-title']}>{t('catalog.length')}</legend>
              {LENGTHS.map((length) => (
                <label key={length} className={styles.check}>
                  <input
                    type="checkbox"
                    checked={selectedLength.includes(length)}
                    onChange={() => toggleLength(length)}
                  />
                  <span>{t(`catalog.lengths.${length}`)}</span>
                </label>
              ))}
            </fieldset>
          )}

          <fieldset className={styles.group}>
            <legend className={styles['group-title']}>{t('catalog.price')}</legend>
            <form className={styles.price} onSubmit={submitPrice}>
              <label className={styles['price-field']}>
                <span>{t('catalog.priceFrom')}</span>
                <input
                  type="number"
                  inputMode="numeric"
                  min={0}
                  max={MAX_PRICE}
                  step={100}
                  value={localMin}
                  placeholder="0"
                  onChange={(event) => {
                    const value = toPriceInput(event.target.value)
                    if (value !== null) setLocalMin(value)
                  }}
                />
              </label>
              <span className={styles['price-dash']} aria-hidden="true">—</span>
              <label className={styles['price-field']}>
                <span>{t('catalog.priceTo')}</span>
                <input
                  type="number"
                  inputMode="numeric"
                  min={0}
                  max={MAX_PRICE}
                  step={100}
                  value={localMax}
                  placeholder="∞"
                  onChange={(event) => {
                    const value = toPriceInput(event.target.value)
                    if (value !== null) setLocalMax(value)
                  }}
                />
              </label>
              <button
                type="submit"
                className={`btn btn-soft btn-sm ${styles['price-apply']}`}
                disabled={String(localMin) === String(minPrice) && String(localMax) === String(maxPrice)}
              >
                {t('catalog.applyPrice')}
              </button>
            </form>
          </fieldset>

          <div className={styles.help}>
            <p className="t-headline-sm">{t('catalog.helpTitle')}</p>
            <p className="t-body-sm t-secondary">{t('catalog.helpText')}</p>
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
          </div>
        </div>

        <div className={styles['sheet-actions']}>
          <button type="button" className="btn btn-soft" onClick={clearFilters} disabled={!hasFilters}>
            {t('catalog.resetAll')}
          </button>
          <button type="button" className="btn btn-primary" onClick={closeFiltersPanel}>
            {t('catalog.showResults', { count: totalProducts })}
          </button>
        </div>
      </aside>
    </>
  )
}
