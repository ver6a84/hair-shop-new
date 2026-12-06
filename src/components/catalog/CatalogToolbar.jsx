'use client'

import { useFilters } from '@/context'
import { useTranslation } from '@/hooks/useTranslation'
import { formatPrice } from '@/utils/format'
import UiIcon from '../ui/UiIcon'
import styles from './Catalog.module.css'

export default function CatalogToolbar({ totalProducts }) {
  const {
    selectedType,
    selectedLength,
    minPrice,
    maxPrice,
    sortOrder,
    isFiltersOpen,
    toggleType,
    toggleLength,
    clearPriceFilter,
    clearFilters,
    setSort,
    toggleFiltersOpen,
  } = useFilters()
  const { t } = useTranslation()

  const chips = [
    ...selectedType.map((type) => ({
      key: `type-${type}`,
      label: t(`catalog.types.${type}`),
      remove: () => toggleType(type),
    })),
    ...selectedLength.map((length) => ({
      key: `length-${length}`,
      label: t(`catalog.lengths.${length}`),
      remove: () => toggleLength(length),
    })),
  ]

  if (minPrice || maxPrice) {
    const min = minPrice && formatPrice(minPrice)
    const max = maxPrice && formatPrice(maxPrice)
    const priceKey = min && max ? 'range' : min ? 'from' : 'to'
    chips.push({
      key: 'price',
      label: t(`catalog.priceChip.${priceKey}`, { min, max }),
      remove: clearPriceFilter,
    })
  }

  return (
    <div className={styles.toolbar}>
      <div className={styles['toolbar-row']}>
        <button
          type="button"
          className={styles['filters-toggle']}
          onClick={toggleFiltersOpen}
          aria-expanded={isFiltersOpen}
          aria-controls="catalog-filters"
        >
          <UiIcon name="sliders" size={18} />
          <span>{t('catalog.filters')}</span>
          {chips.length > 0 && <span className={styles.badge}>{chips.length}</span>}
        </button>

        <p className={styles.count} aria-live="polite">{t('catalog.found', { count: totalProducts })}</p>

        <label className={styles.sort}>
          <span className={styles['sort-label']}>{t('catalog.sort')}</span>
          <select value={sortOrder === 'desc' ? 'desc' : 'asc'} onChange={(event) => setSort(event.target.value)}>
            <option value="asc">{t('catalog.sortAsc')}</option>
            <option value="desc">{t('catalog.sortDesc')}</option>
          </select>
          <UiIcon name="chevronDown" size={16} className={styles['sort-icon']} />
        </label>
      </div>

      {chips.length > 0 && (
        <div className={styles.chips}>
          <span className={styles['chips-label']}>{t('catalog.active')}</span>
          {chips.map((chip) => (
            <button
              key={chip.key}
              type="button"
              className={styles.chip}
              onClick={chip.remove}
              aria-label={t('catalog.removeFilter', { name: chip.label })}
            >
              <span>{chip.label}</span>
              <UiIcon name="close" size={14} />
            </button>
          ))}
          <button type="button" className={styles['link-button']} onClick={clearFilters}>
            {t('catalog.resetAll')}
          </button>
        </div>
      )}
    </div>
  )
}
