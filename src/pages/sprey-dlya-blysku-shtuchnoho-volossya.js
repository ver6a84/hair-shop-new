import InfoPage from '@/components/info/InfoPage'
import { getProduct } from '@/api'
import { CATEGORIES_URLS, PRODUCT_CATEGORIES, ROUTES, SHINE_SPRAY_ID, SITE_URL } from '@/utils/constants'
import { getLocalizedUrl } from '@/utils/i18n'
import { useTranslation } from '@/hooks/useTranslation'
import * as uk from '@/content/sprey-dlya-blysku-shtuchnoho-volossya/uk'
import * as ru from '@/content/sprey-dlya-blysku-shtuchnoho-volossya/ru'

const PAGE_PATH = ROUTES.SHINE_SPRAY
const PRODUCT_PATH = `/products/${CATEGORIES_URLS[PRODUCT_CATEGORIES.ACCESSORIES]}/${SHINE_SPRAY_ID}`
const CONTENT = { uk, ru }

// rendered on request, so the price is always the one in the shop
export async function getServerSideProps() {
  let product = null
  try {
    product = (await getProduct(SHINE_SPRAY_ID)) || null
  } catch (error) {
    console.error('Failed to load the article product:', error)
  }
  return { props: { product } }
}

const buildSchemas = ({ meta, faq }, locale) => {
  const pageUrl = getLocalizedUrl(PAGE_PATH, locale)

  const articleSchema = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: meta.headline,
    description: meta.description,
    image: `${SITE_URL}/shine-spray.webp`,
    inLanguage: locale,
    author: { '@type': 'Organization', name: 'Перуки Тут', url: SITE_URL },
    publisher: {
      '@type': 'Organization',
      name: 'Перуки Тут',
      logo: { '@type': 'ImageObject', url: `${SITE_URL}/logo.webp` },
    },
    datePublished: '2026-12-25',
    dateModified: '2026-12-25',
    mainEntityOfPage: pageUrl,
  }

  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faq.map(({ question, answer }) => ({
      '@type': 'Question',
      name: question,
      acceptedAnswer: { '@type': 'Answer', text: answer },
    })),
  }

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: meta.breadcrumbHome, item: getLocalizedUrl('/', locale) },
      { '@type': 'ListItem', position: 2, name: meta.breadcrumbPage, item: pageUrl },
    ],
  }

  return [articleSchema, faqSchema, breadcrumbSchema]
}

export default function ShineSprayArticle({ product }) {
  const { t, locale } = useTranslation()
  const content = CONTENT[locale] || CONTENT.uk
  const { page, default: Content } = content
  const price = product?.variants?.[0]?.price
  const meta = {
    ...content.meta,
    description: price ? `${content.meta.description} Tutue Shine Spray — ${price} ${t('currency')}.` : content.meta.description,
  }

  return (
    <InfoPage
      path={PAGE_PATH}
      meta={meta}
      {...page}
      head={buildSchemas(content, locale).map((schema) => (
        <script
          key={schema['@type']}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
        />
      ))}
    >
      <Content product={product} productHref={PRODUCT_PATH} />
    </InfoPage>
  )
}
