import InfoPage from '@/components/info/InfoPage'
import { useTranslation } from '@/hooks/useTranslation'
import * as uk from '@/content/return/uk'
import * as ru from '@/content/return/ru'

const CONTENT = { uk, ru }

export default function Return() {
  const { locale } = useTranslation()
  const { meta, page, default: Content } = CONTENT[locale] || CONTENT.uk

  return (
    <InfoPage path="/return" meta={meta} {...page}>
      <Content />
    </InfoPage>
  )
}
