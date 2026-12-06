import InfoPage from '@/components/info/InfoPage'
import { useTranslation } from '@/hooks/useTranslation'
import * as uk from '@/content/delivery-ukraine/uk'
import * as ru from '@/content/delivery-ukraine/ru'

const CONTENT = { uk, ru }

export default function Delivery() {
  const { locale } = useTranslation()
  const { meta, page, default: Content } = CONTENT[locale] || CONTENT.uk

  return (
    <InfoPage path="/delivery-ukraine" meta={meta} {...page}>
      <Content />
    </InfoPage>
  )
}
