'use client'

import { useState } from 'react'
import { useTranslation } from '@/hooks/useTranslation'
import UiIcon from '../ui/UiIcon'
import Stars from './Stars'
import styles from './Product.module.css'

const PAGE = 4

const initials = (name = '') =>
  name.trim().split(/\s+/).slice(0, 2).map((part) => part[0]?.toUpperCase() || '').join('') || '★'

export default function ProductReviews({ reviews, count, average, add }) {
  const { t } = useTranslation()
  const [visible, setVisible] = useState(PAGE)
  const [formOpen, setFormOpen] = useState(false)
  const [name, setName] = useState('')
  const [rating, setRating] = useState(0)
  const [hovered, setHovered] = useState(0)
  const [text, setText] = useState('')
  const [message, setMessage] = useState(null)
  const [sending, setSending] = useState(false)

  const submit = async (event) => {
    event.preventDefault()
    if (!rating) {
      setMessage({ type: 'error', text: t('reviews.ratingRequired') })
      return
    }
    setSending(true)
    try {
      await add({ name: name.trim() || t('reviews.anonymous'), rating, review: text.trim() || null })
      setName('')
      setRating(0)
      setText('')
      setFormOpen(false)
      setVisible(PAGE)
      setMessage({ type: 'success', text: t('reviews.thanks') })
    } catch (error) {
      console.error(error)
      setMessage({ type: 'error', text: t('reviews.error') })
    } finally {
      setSending(false)
    }
  }

  return (
    <section className={styles.reviews} id="reviews" aria-labelledby="reviews-title">
      <div className={styles['reviews-head']}>
        <div>
          <h2 id="reviews-title" className="t-headline-lg">{t('reviews.title')}</h2>
          {count > 0 && (
            <div className={styles['reviews-summary']}>
              <span className={styles['reviews-average']}>{average.toFixed(1)}</span>
              <Stars value={average} size={18} label={t('productPage.rating', { value: average.toFixed(1) })} />
              <span className="t-body-sm t-muted">{t('reviews.count', { count })}</span>
            </div>
          )}
        </div>
        {!formOpen && (
          <button type="button" className="btn btn-soft" onClick={() => { setFormOpen(true); setMessage(null) }}>
            <UiIcon name="plus" size={18} />
            {t('reviews.leave')}
          </button>
        )}
      </div>

      {message && (
        <p className={`${styles['reviews-message']} ${message.type === 'error' ? styles['reviews-message-error'] : ''}`} role="status">
          {message.text}
        </p>
      )}

      {formOpen && (
        <form className={styles['review-form']} onSubmit={submit}>
          <h3 className="t-headline-sm">{t('reviews.formTitle')}</h3>

          <fieldset className={styles['review-rating']}>
            <legend>{t('reviews.chooseRating')}</legend>
            <div onMouseLeave={() => setHovered(0)}>
              {[1, 2, 3, 4, 5].map((star) => (
                <label key={star} onMouseEnter={() => setHovered(star)} className={star <= (hovered || rating) ? styles['rate-on'] : ''}>
                  <input
                    type="radio"
                    name="rating"
                    value={star}
                    checked={rating === star}
                    onChange={() => { setRating(star); setMessage(null) }}
                    className="visually-hidden"
                  />
                  <UiIcon name="star" size={28} strokeWidth={1.5} filled={star <= (hovered || rating)} />
                  <span className="visually-hidden">{t('reviews.ratingLabel', { star })}</span>
                </label>
              ))}
            </div>
          </fieldset>

          <label className={styles.field}>
            <span>{t('reviews.nameLabel')}</span>
            <input type="text" value={name} maxLength={60} placeholder={t('reviews.namePlaceholder')} onChange={(e) => setName(e.target.value)} />
          </label>

          <label className={styles.field}>
            <span>{t('reviews.commentLabel')}</span>
            <textarea rows={4} value={text} maxLength={2000} placeholder={t('reviews.commentPlaceholder')} onChange={(e) => setText(e.target.value)} />
          </label>

          <div className={styles['review-actions']}>
            <button type="button" className="btn btn-light" onClick={() => setFormOpen(false)}>{t('reviews.cancel')}</button>
            <button type="submit" className="btn btn-primary" disabled={sending}>{t('reviews.submit')}</button>
          </div>
        </form>
      )}

      {count === 0 && !formOpen && <p className="t-body-md t-secondary">{t('reviews.empty')}</p>}

      {count > 0 && (
        <ul className={styles['review-list']}>
          {reviews.slice(0, visible).map((review, i) => (
            <li key={review.id || `${review.created_at}-${i}`} className={styles.review}>
              <div className={styles['review-top']}>
                <span className={styles.avatar} aria-hidden="true">{initials(review.author)}</span>
                <div>
                  <p className={styles['review-author']}>{review.author}</p>
                  <p className="t-label-sm t-muted">
                    {new Date(review.created_at).toLocaleDateString(t('dateLocale'), { year: 'numeric', month: 'long', day: 'numeric' })}
                  </p>
                </div>
                <Stars value={review.rating} size={16} label={t('productPage.rating', { value: review.rating })} />
              </div>
              {review.text && <p className={styles['review-text']}>{review.text}</p>}
            </li>
          ))}
        </ul>
      )}

      {count > visible && (
        <button type="button" className={`btn btn-light ${styles['reviews-more']}`} onClick={() => setVisible((v) => v + PAGE)}>
          {t('reviews.showMore')}
        </button>
      )}
    </section>
  )
}
