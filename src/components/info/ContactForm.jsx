import { useRef, useState } from 'react'
import emailjs from '@emailjs/browser'
import { SERVICE_ID, TEMPLATE_ID_CONTACT_US, PUBLIC_KEY } from '@/utils/constants'
import { useTranslation } from '@/hooks/useTranslation'
import UiIcon from '../ui/UiIcon'
import styles from './Contact.module.css'

// sends the same fields as before the redesign: user_name, user_email, user_tel, message
export default function ContactForm({ id = 'form', titleTag: Title = 'h2' }) {
  const form = useRef()
  const [status, setStatus] = useState(null)
  const [isSending, setIsSending] = useState(false)
  const { t } = useTranslation()

  const send = async (e) => {
    e.preventDefault()
    if (!form.current || isSending) return
    setIsSending(true)
    setStatus(null)
    try {
      await emailjs.sendForm(SERVICE_ID, TEMPLATE_ID_CONTACT_US, form.current, PUBLIC_KEY)
      setStatus('sent')
      form.current.reset()
    } catch (err) {
      console.error(err)
      setStatus('error')
    } finally {
      setIsSending(false)
    }
  }

  return (
    <section id={id} className={styles['form-card']}>
      <Title className={styles['form-title']}>{t('contactPage.formTitle')}</Title>
      <p className={styles['form-text']}>{t('contactPage.formText')}</p>

      <form ref={form} onSubmit={send} autoComplete="on" className={styles.form}>
        <label className={styles.field}>
          <span>{t('contactUs.name')} <em aria-hidden="true">*</em></span>
          <input type="text" name="user_name" placeholder={t('contactUs.namePlaceholder')} autoComplete="name" required />
        </label>
        <label className={styles.field}>
          <span>Email <em aria-hidden="true">*</em></span>
          <input type="email" name="user_email" placeholder="example@gmail.com" autoComplete="email" required />
        </label>
        <label className={`${styles.field} ${styles['field-wide']}`}>
          <span>{t('contactUs.phone')}</span>
          <input type="tel" name="user_tel" placeholder="+380..." autoComplete="tel" inputMode="tel" />
        </label>
        <label className={`${styles.field} ${styles['field-wide']}`}>
          <span>{t('contactUs.message')} <em aria-hidden="true">*</em></span>
          <textarea name="message" rows={5} placeholder={t('contactUs.messagePlaceholder')} required />
        </label>

        <div className={styles['form-footer']}>
          <button type="submit" className="btn btn-primary" disabled={isSending}>
            <UiIcon name="send" size={18} />
            {isSending ? t('contactUs.sending') : t('contactUs.send')}
          </button>
          {status && (
            <p className={`${styles.status} ${styles[`status-${status}`]}`} role={status === 'error' ? 'alert' : 'status'}>
              {status === 'sent' ? t('contactPage.sent') : t('contactPage.error')}
            </p>
          )}
        </div>
      </form>
    </section>
  )
}
