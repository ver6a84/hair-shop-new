import Head from 'next/head'
import Products from '@/components/Products'
import CanonicalLink from '@/components/CanonicalLink'
import { getProducts } from '@/api/index'
import { PRODUCT_CATEGORIES, CATEGORY_ID_BY_URL } from '@/utils/constants'
import { PROMO_COOKIE, parsePromo, toFullPriceRange } from '@/utils/discount'
import { useTranslation } from '@/hooks/useTranslation'

// divides evenly into the 2- and 3-column grids
const PAGE_SIZE = 12

export async function getServerSideProps(context) {
  const { slug } = context.params
  const query = context.query

  const selectedCategory = CATEGORY_ID_BY_URL[slug] || PRODUCT_CATEGORIES.WIGS
  const page = Math.max(1, Number(query.page) || 1)

  const hasDiscount = parsePromo(query.promo) || parsePromo(context.req.cookies[PROMO_COOKIE])
  const priceRange = hasDiscount ? toFullPriceRange(query) : {}

  const { items, totalPages, totalProducts } = await getProducts({ ...query, ...priceRange, category: selectedCategory, page, limit: PAGE_SIZE })

  return {
    props: {
      products: Array.isArray(items) ? items : [],
      totalPages: totalPages || 0,
      totalProducts,
      page,
      perPage: PAGE_SIZE,
      selectedCategory,
      slug
    }
  }
}

export default function ProductsPage({ products, totalPages, totalProducts, page, perPage, selectedCategory, slug }) {
  const { t } = useTranslation()

  return (
    <>
      <Head>
        <title>{t('meta.categoryTitle', { category: t(`categories.${selectedCategory}`) })}</title>
      </Head>
      <CanonicalLink path={`/products/${slug}`} />
      <Products
        products={products}
        totalPages={totalPages}
        totalProducts={totalProducts}
        page={page}
        perPage={perPage}
        selectedCategory={selectedCategory}
      />
    </>
  )
}
