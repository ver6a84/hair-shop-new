'use client'

import { useEffect, useRef, useState } from 'react'
import { getImageUrlByKey } from '@/api/images'
import { useTranslation } from '@/hooks/useTranslation'
import UiIcon from '../ui/UiIcon'
import styles from './Product.module.css'

const src = (image, width) => getImageUrlByKey(image, { width, quality: 90 })

// Swipeable photos (scroll snap), arrows on devices with a mouse, a counter and thumbnails.
// Rendered with a `key` per colour, so changing the colour starts again from the first photo.
export default function ProductGallery({ images, alt, overlay }) {
  const { t } = useTranslation()
  const trackRef = useRef(null)
  const [index, setIndex] = useState(0)
  const total = images.length

  useEffect(() => {
    const track = trackRef.current
    if (!track) return undefined
    const onScroll = () => {
      const next = Math.round(track.scrollLeft / track.clientWidth)
      setIndex((current) => (current === next ? current : next))
    }
    track.addEventListener('scroll', onScroll, { passive: true })
    return () => track.removeEventListener('scroll', onScroll)
  }, [])

  const goTo = (target) => {
    const track = trackRef.current
    if (!track) return
    const next = (target + total) % total
    track.scrollTo({ left: next * track.clientWidth, behavior: 'smooth' })
    setIndex(next)
  }

  return (
    <div className={styles.gallery}>
      <div className={styles['gallery-main']}>
        <div
          ref={trackRef}
          className={styles['gallery-track']}
          tabIndex={0}
          aria-roledescription="carousel"
          aria-label={alt}
          onKeyDown={(event) => {
            if (event.key === 'ArrowRight') { event.preventDefault(); goTo(index + 1) }
            if (event.key === 'ArrowLeft') { event.preventDefault(); goTo(index - 1) }
          }}
        >
          {images.map((image, i) => (
            <div
              key={image.id || i}
              className={styles['gallery-slide']}
              role="group"
              aria-roledescription="slide"
              aria-label={t('productPage.photo', { index: i + 1, total })}
            >
              <img
                src={src(image, 800)}
                srcSet={`${src(image, 480)} 480w, ${src(image, 800)} 800w, ${src(image, 1200)} 1200w`}
                sizes="(min-width: 1024px) 50vw, 100vw"
                width={600}
                height={800}
                alt={i === 0 ? alt : ''}
                loading={i === 0 ? 'eager' : 'lazy'}
                fetchPriority={i === 0 ? 'high' : undefined}
                decoding="async"
                draggable={false}
              />
            </div>
          ))}
        </div>

        {overlay}

        {total > 1 && (
          <>
            <button type="button" className={`${styles['gallery-arrow']} ${styles['gallery-prev']}`} onClick={() => goTo(index - 1)} aria-label={t('productPage.prevPhoto')}>
              <UiIcon name="chevronLeft" size={20} />
            </button>
            <button type="button" className={`${styles['gallery-arrow']} ${styles['gallery-next']}`} onClick={() => goTo(index + 1)} aria-label={t('productPage.nextPhoto')}>
              <UiIcon name="chevronRight" size={20} />
            </button>
            <span className={styles['gallery-counter']} aria-hidden="true">{index + 1} / {total}</span>
          </>
        )}
      </div>

      {total > 1 && (
        <div className={styles.thumbs}>
          {images.map((image, i) => (
            <button
              key={image.id || i}
              type="button"
              className={`${styles.thumb} ${i === index ? styles['thumb-active'] : ''}`}
              onClick={() => goTo(i)}
              aria-label={t('productPage.photo', { index: i + 1, total })}
              aria-current={i === index ? 'true' : undefined}
            >
              <img src={getImageUrlByKey(image, { width: 160, quality: 80 })} alt="" width={64} height={80} loading="lazy" />
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
