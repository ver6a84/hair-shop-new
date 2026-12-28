import InfoPage from '@/components/info/InfoPage'
import { getLiderProducts } from '@/api'
import { PRODUCT_CATEGORIES, ROUTES, SITE_URL } from '@/utils/constants'
import { getLocalizedUrl } from '@/utils/i18n'
import { useTranslation } from '@/hooks/useTranslation'
import * as uk from '@/content/prymirka-peruky-onlain/uk'
import * as ru from '@/content/prymirka-peruky-onlain/ru'

const PAGE_PATH = ROUTES.TRY_ON
const CONTENT = { uk, ru }

// rendered on request, so the wigs and prices are always the ones in the shop
export async function getServerSideProps() {
  let products = []
  try {
    products = ((await getLiderProducts()) || [])
      .filter((product) => product.category === PRODUCT_CATEGORIES.WIGS)
  } catch (error) {
    console.error('Failed to load the article products:', error)
  }
  return { props: { products } }
}

const buildSchemas = ({ meta, faq }, locale) => {
  const pageUrl = getLocalizedUrl(PAGE_PATH, locale)
  return [
    {
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: meta.headline,
      description: meta.description,
      image: `${SITE_URL}/try-on-after.webp`,
      inLanguage: locale,
      author: { '@type': 'Organization', name: 'Перуки Тут', url: SITE_URL },
      publisher: {
        '@type': 'Organization',
        name: 'Перуки Тут',
        logo: { '@type': 'ImageObject', url: `${SITE_URL}/logo.webp` },
      },
      datePublished: '2026-12-28',
      dateModified: '2026-12-28',
      mainEntityOfPage: pageUrl,
    },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: faq.map(({ question, answer }) => ({
        '@type': 'Question',
        name: question,
        acceptedAnswer: { '@type': 'Answer', text: answer },
      })),
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: meta.breadcrumbHome, item: getLocalizedUrl('/', locale) },
        { '@type': 'ListItem', position: 2, name: meta.breadcrumbPage, item: pageUrl },
      ],
    },
  ]
}

export default function WigTryOnArticle({ products }) {
  const { locale } = useTranslation()
  const content = CONTENT[locale] || CONTENT.uk
  const { meta, page, default: Content } = content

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
      <Content products={products} />
    </InfoPage>
  )
}
