import InfoPage from '@/components/info/InfoPage'
import StoreSection from '@/components/home/StoreSection'
import { useTranslation } from '@/hooks/useTranslation'
import * as uk from '@/content/about/uk'
import * as ru from '@/content/about/ru'

const CONTENT = { uk, ru }

export default function About() {
  const { locale } = useTranslation()
  const { meta, page, default: Content } = CONTENT[locale] || CONTENT.uk

  return (
    <InfoPage path="/about" meta={meta} {...page} after={<StoreSection />}>
      <Content />
    </InfoPage>
  )
}
