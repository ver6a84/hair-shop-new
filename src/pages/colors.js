import InfoPage from '@/components/info/InfoPage'
import { useTranslation } from '@/hooks/useTranslation'
import * as uk from '@/content/colors/uk'
import * as ru from '@/content/colors/ru'

const CONTENT = { uk, ru }

export default function Colors() {
  const { locale } = useTranslation()
  const { meta, page, default: Content } = CONTENT[locale] || CONTENT.uk

  return (
    <InfoPage path="/colors" meta={meta} {...page}>
      <Content />
    </InfoPage>
  )
}
