import InfoPage from '@/components/info/InfoPage'
import { useTranslation } from '@/hooks/useTranslation'
import * as uk from '@/content/privacy/uk'
import * as ru from '@/content/privacy/ru'

const CONTENT = { uk, ru }

export default function Privacy() {
  const { locale } = useTranslation()
  const { meta, page, default: Content } = CONTENT[locale] || CONTENT.uk

  return (
    <InfoPage path="/privacy" meta={meta} {...page}>
      <Content />
    </InfoPage>
  )
}
