import InfoPage from '@/components/info/InfoPage'
import { useTranslation } from '@/hooks/useTranslation'
import * as uk from '@/content/oferta/uk'
import * as ru from '@/content/oferta/ru'

const CONTENT = { uk, ru }

export default function Oferta() {
  const { locale } = useTranslation()
  const { meta, page, default: Content } = CONTENT[locale] || CONTENT.uk

  return (
    <InfoPage path="/oferta" meta={meta} {...page}>
      <Content />
    </InfoPage>
  )
}
