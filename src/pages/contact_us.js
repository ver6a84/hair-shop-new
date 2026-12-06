import InfoPage from '@/components/info/InfoPage'
import ContactForm from '@/components/info/ContactForm'
import { useTranslation } from '@/hooks/useTranslation'

export default function ContactUs() {
  const { t } = useTranslation()

  return (
    <InfoPage
      path="/contact_us"
      meta={{ title: t('meta.contactUsTitle'), description: t('contactPage.description') }}
      eyebrow={t('contactPage.eyebrow')}
      title={t('contactUs.title')}
      intro={t('contactPage.intro')}
      banner={false}
    >
      <ContactForm titleTag="h2" />
    </InfoPage>
  )
}
