import Head from 'next/head'
import CanonicalLink from '@/components/CanonicalLink'
import HomeHero from '@/components/home/HomeHero'
import HomeCategories from '@/components/home/HomeCategories'
import Bestsellers from '@/components/home/Bestsellers'
import ConsultationBanner from '@/components/home/ConsultationBanner'
import Guides from '@/components/home/Guides'
import StoreSection from '@/components/home/StoreSection'
import Benefits from '@/components/home/Benefits'
import { getLiderProducts } from '@/api'
import { LIDER_IDS } from '@/utils/constants'
import { useTranslation } from '@/hooks/useTranslation'

export async function getServerSideProps() {
  const products = (await getLiderProducts()) || []
  // keep the order of LIDER_IDS, the api returns them sorted by price
  const liderProducts = LIDER_IDS.map((id) => products.find((product) => product.id === id)).filter(Boolean)
  return { props: { liderProducts } }
}

export default function Home({ liderProducts }) {
  const { t } = useTranslation()

  return (
    <>
      <Head>
        <title>{t('meta.homeTitle')}</title>
        <meta name="description" key="description" content={t('meta.homeDescription')} />
      </Head>
      <CanonicalLink path="/" />
      <HomeHero />
      <HomeCategories />
      <Bestsellers products={liderProducts} />
      <ConsultationBanner />
      <Guides />
      <StoreSection />
      <Benefits />
    </>
  )
}
