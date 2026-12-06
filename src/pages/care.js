import InfoPage from '@/components/info/InfoPage'
import { useTranslation } from '@/hooks/useTranslation'
import * as uk from '@/content/care/uk'
import * as ru from '@/content/care/ru'

const CONTENT = { uk, ru }

export default function Care() {
  const { locale } = useTranslation()
  const { meta, page, default: Content } = CONTENT[locale] || CONTENT.uk

  return (
    <InfoPage path="/care" meta={meta} {...page}>
      <Content />
    </InfoPage>
  )
}
