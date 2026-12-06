import UiIcon from '../ui/UiIcon'
import styles from './Product.module.css'

// five stars filled to `value` (halves rounded to the nearest half star)
export default function Stars({ value, size = 16, label }) {
  const rounded = Math.round(Number(value || 0) * 2) / 2

  return (
    <span className={styles.stars} role={label ? 'img' : undefined} aria-label={label} aria-hidden={label ? undefined : 'true'}>
      {[1, 2, 3, 4, 5].map((star) => {
        const fill = rounded >= star ? 1 : rounded >= star - 0.5 ? 0.5 : 0
        return (
          <span key={star} className={styles.star} style={{ width: size, height: size }}>
            <UiIcon name="star" size={size} strokeWidth={1.5} className={styles['star-empty']} />
            {fill > 0 && (
              <span className={styles['star-fill']} style={{ width: `${fill * 100}%` }}>
                <UiIcon name="star" size={size} strokeWidth={1.5} filled />
              </span>
            )}
          </span>
        )
      })}
    </span>
  )
}
